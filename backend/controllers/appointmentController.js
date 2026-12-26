const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Invoice = require('../models/Invoice');

// @desc    Book a new appointment (with double-booking prevention & automatic invoice)
// @route   POST /api/appointments
// @access  Private (Patient)
const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, timeSlot, reason, symptoms } = req.body;

    if (!doctorId || !appointmentDate || !timeSlot || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Doctor, appointment date, time slot, and reason are required',
      });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    if (appointmentDate < todayStr) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book an appointment in the past',
      });
    }

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || doctor.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Selected doctor is not available' });
    }

    // Backend validation to prevent double booking
    const conflict = await Appointment.findOne({
      doctor: doctor._id,
      appointmentDate,
      timeSlot,
      status: { $in: ['Pending', 'Confirmed', 'Completed'] },
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for this doctor. Please select another time.',
      });
    }

    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctor._id,
      department: doctor.department,
      appointmentDate,
      timeSlot,
      reason,
      symptoms: symptoms || '',
      consultationFee: doctor.consultationFee,
      status: 'Pending',
    });

    // Automatically create an invoice for the appointment
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const subtotal = doctor.consultationFee;
    const tax = 0;
    const totalAmount = subtotal + tax;

    const invoice = await Invoice.create({
      invoiceNumber,
      patient: patient._id,
      doctor: doctor._id,
      appointment: appointment._id,
      items: [
        {
          description: `Consultation Fee - ${doctor.specialization}`,
          amount: subtotal,
        },
      ],
      subtotal,
      tax,
      totalAmount,
      status: 'Unpaid',
    });

    const populated = await Appointment.findById(appointment._id)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email phone' } })
      .populate('department', 'name');

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment: populated,
      invoice,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointments for current user (Patient, Doctor, or Admin)
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });
      filter.patient = patient._id;
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      filter.doctor = doctor._id;
    }

    const appointments = await Appointment.find(filter)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email phone' },
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email phone' },
      })
      .populate('department', 'name')
      .sort({ appointmentDate: -1, createdAt: -1 });

    res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status (Confirm, Reject, Complete, Cancel)
// @route   PATCH /api/appointments/:id/status
// @access  Private
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, notes, cancellationReason } = req.body;
    const allowedStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment status' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient || String(appointment.patient) !== String(patient._id)) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this appointment' });
      }
      if (status !== 'Cancelled') {
        return res.status(403).json({ success: false, message: 'Patients can only cancel their appointments' });
      }
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor || String(appointment.doctor) !== String(doctor._id)) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this appointment' });
      }
      if (!['Confirmed', 'Rejected', 'Completed'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Doctors can confirm, reject, or complete appointments' });
      }
    }

    appointment.status = status;
    if (notes !== undefined) appointment.notes = notes;
    if (cancellationReason !== undefined) appointment.cancellationReason = cancellationReason;
    await appointment.save();

    res.json({
      success: true,
      message: `Appointment marked as ${status}`,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookAppointment,
  getAppointments,
  updateAppointmentStatus,
};
