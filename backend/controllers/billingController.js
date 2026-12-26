const crypto = require('crypto');
const Razorpay = require('razorpay');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Patient = require('../models/Patient');
const { generateInvoicePDF } = require('../utils/pdfGenerator');

const hasLiveRazorpayKeys = () => {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  return (
    keyId.startsWith('rzp_') &&
    !keyId.includes('your_key_id') &&
    !keyId.includes('demo') &&
    keySecret.length > 10 &&
    !keySecret.includes('your_razorpay') &&
    !keySecret.includes('demo')
  );
};

// @desc    Get invoices (Patient sees own, Admin sees all)
// @route   GET /api/billing/invoices
// @access  Private
const getInvoices = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });
      filter.patient = patient._id;
    }

    const invoices = await Invoice.find(filter)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .populate('appointment', 'appointmentDate timeSlot status')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: invoices.length, invoices });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment history
// @route   GET /api/billing/payments
// @access  Private
const getPayments = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });
      filter.patient = patient._id;
    }

    const payments = await Payment.find(filter)
      .populate('invoice', 'invoiceNumber totalAmount status')
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a Razorpay order (Test Mode)
// @route   POST /api/billing/create-order
// @access  Private (Patient)
const createRazorpayOrder = async (req, res, next) => {
  try {
    const { invoiceId } = req.body;
    if (!invoiceId) {
      return res.status(400).json({ success: false, message: 'Invoice ID is required' });
    }

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    const invoice = await Invoice.findById(invoiceId);
    if (!invoice || String(invoice.patient) !== String(patient._id)) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (invoice.status === 'Paid') {
      return res.status(400).json({ success: false, message: 'This invoice is already paid' });
    }

    const amountInPaise = Math.round(invoice.totalAmount * 100);
    let orderId;
    let mode = 'razorpay_test_mode';

    if (hasLiveRazorpayKeys()) {
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: invoice.invoiceNumber,
      });
      orderId = order.id;
      mode = 'razorpay';
    } else {
      orderId = `order_test_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const payment = await Payment.create({
      invoice: invoice._id,
      patient: patient._id,
      appointment: invoice.appointment,
      amount: invoice.totalAmount,
      currency: 'INR',
      paymentMethod: mode,
      razorpayOrderId: orderId,
      status: 'Created',
    });

    res.json({
      success: true,
      mode,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_medicare_demo_key',
      order: {
        id: orderId,
        amount: amountInPaise,
        currency: 'INR',
        receipt: invoice.invoiceNumber,
      },
      paymentId: payment._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay payment signature on server before marking Paid
// @route   POST /api/billing/verify-payment
// @access  Private (Patient)
const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, simulateTestCheckout } = req.body;

    if (!razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'Razorpay order ID is required' });
    }

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment order not found' });
    }

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient || String(payment.patient) !== String(patient._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to verify this payment' });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET || 'medicare_demo_razorpay_secret_key';
    let paymentIdToVerify = razorpay_payment_id;
    let signatureToVerify = razorpay_signature;

    // In local test-mode simulation (when live Razorpay keys are not set), generate the HMAC signature using server secret only if simulateTestCheckout is explicitly requested AND order is a test order
    if (simulateTestCheckout && payment.paymentMethod === 'razorpay_test_mode' && razorpay_order_id.startsWith('order_test_')) {
      paymentIdToVerify = paymentIdToVerify || `pay_test_${Date.now()}`;
      signatureToVerify = crypto
        .createHmac('sha256', secret)
        .update(`${razorpay_order_id}|${paymentIdToVerify}`)
        .digest('hex');
    }

    if (!paymentIdToVerify || !signatureToVerify) {
      payment.status = 'Failed';
      await payment.save();
      return res.status(400).json({ success: false, message: 'Payment verification failed: missing payment ID or signature' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${paymentIdToVerify}`)
      .digest('hex');

    if (expectedSignature !== signatureToVerify) {
      payment.status = 'Failed';
      await payment.save();
      return res.status(400).json({ success: false, message: 'Payment verification failed: invalid signature' });
    }

    payment.razorpayPaymentId = paymentIdToVerify;
    payment.razorpaySignature = signatureToVerify;
    payment.status = 'Verified';
    payment.verifiedAt = new Date();
    await payment.save();

    const invoice = await Invoice.findByIdAndUpdate(
      payment.invoice,
      { status: 'Paid', paidAt: new Date() },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Payment verified and invoice marked as Paid',
      payment,
      invoice,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download invoice as PDF
// @route   GET /api/billing/invoices/:id/pdf
// @access  Private
const downloadInvoicePDF = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient || String(invoice.patient._id) !== String(patient._id)) {
        return res.status(403).json({ success: false, message: 'Not authorized to download this invoice' });
      }
    }

    const pdfBuffer = await generateInvoicePDF(invoice);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="MediCare-Invoice-${invoice.invoiceNumber}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInvoices,
  getPayments,
  createRazorpayOrder,
  verifyRazorpayPayment,
  downloadInvoicePDF,
};
