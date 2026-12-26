const express = require('express');
const router = express.Router();
const {
  getInvoices,
  getPayments,
  createRazorpayOrder,
  verifyRazorpayPayment,
  downloadInvoicePDF,
} = require('../controllers/billingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/invoices', protect, authorize('patient', 'admin'), getInvoices);
router.get('/invoices/:id/pdf', protect, authorize('patient', 'admin'), downloadInvoicePDF);
router.get('/payments', protect, authorize('patient', 'admin'), getPayments);
router.post('/create-order', protect, authorize('patient'), createRazorpayOrder);
router.post('/verify-payment', protect, authorize('patient'), verifyRazorpayPayment);

module.exports = router;
