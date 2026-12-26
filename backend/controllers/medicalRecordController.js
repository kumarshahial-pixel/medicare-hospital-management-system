const MedicalRecord = require('../models/MedicalRecord');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

// @desc    Create a medical record / upload report
// @route   POST /api/medical-records
// @access  Private (Doctor)
const createMedicalRecord = async (req, res, next) => {
  try {
    const { patientId, appointmentId, title, recordType, diagnosis, symptoms, testResults, doctorNotes } = req.body;

    if (!patientId || !title || !diagnosis) {
      return res.status(400).json({
        success: false,
        message: 'Patient, record title, and diagnosis are required',
      });
    }

    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    let fileUrl = '';
    let fileName = '';

    if (req.file) {
      fileName = req.file.originalname;
      if (isCloudinaryConfigured) {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'medicare_records',
          resource_type: 'auto',
        });
        fileUrl = result.secure_url;
      } else {
        fileUrl = `/uploads/${req.file.filename}`;
      }
    }

    const record = await MedicalRecord.create({
      patient: patient._id,
      doctor: doctor._id,
      appointment: appointmentId || undefined,
      title,
      recordType: recordType || 'Diagnosis',
      diagnosis,
      symptoms: symptoms || '',
      testResults: testResults || '',
      doctorNotes: doctorNotes || '',
      fileUrl,
      fileName,
    });

    const populated = await MedicalRecord.findById(record._id)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

    res.status(201).json({
      success: true,
      message: 'Medical record created successfully',
      record: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get medical records (scoped by role)
// @route   GET /api/medical-records
// @access  Private
const getMedicalRecords = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });
      filter.patient = patient._id;
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      if (req.query.patientId) {
        const hasRelationship = await Appointment.exists({
          doctor: doctor._id,
          patient: req.query.patientId,
        });
        if (!hasRelationship) {
          return res.status(403).json({
            success: false,
            message: 'You are only authorized to view records of patients under your care',
          });
        }
        filter.patient = req.query.patientId;
      } else {
        filter.doctor = doctor._id;
      }
    }

    const records = await MedicalRecord.find(filter)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort({ recordDate: -1, createdAt: -1 });

    res.json({ success: true, count: records.length, records });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMedicalRecord,
  getMedicalRecords,
};
