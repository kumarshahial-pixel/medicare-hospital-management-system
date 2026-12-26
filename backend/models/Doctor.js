const mongoose = require('mongoose');

const availabilitySlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      default: '09:00',
    },
    endTime: {
      type: String,
      required: true,
      default: '17:00',
    },
    slotDuration: {
      type: Number,
      default: 30,
      min: 15,
      max: 120,
    },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    qualifications: {
      type: String,
      required: [true, 'Qualifications are required'],
      trim: true,
    },
    experienceYears: {
      type: Number,
      required: true,
      min: 0,
      default: 1,
    },
    consultationFee: {
      type: Number,
      required: [true, 'Consultation fee is required'],
      min: 0,
      default: 500,
    },
    licenseNumber: {
      type: String,
      required: [true, 'Medical license number is required'],
      trim: true,
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    availability: {
      type: [availabilitySlotSchema],
      default: [
        { day: 'Monday', startTime: '09:00', endTime: '17:00', slotDuration: 30 },
        { day: 'Tuesday', startTime: '09:00', endTime: '17:00', slotDuration: 30 },
        { day: 'Wednesday', startTime: '09:00', endTime: '17:00', slotDuration: 30 },
        { day: 'Thursday', startTime: '09:00', endTime: '17:00', slotDuration: 30 },
        { day: 'Friday', startTime: '09:00', endTime: '17:00', slotDuration: 30 },
      ],
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 12,
    },
  },
  {
    timestamps: true,
  }
);

doctorSchema.index({ specialization: 1, status: 1 });
doctorSchema.index({ department: 1 });

module.exports = mongoose.model('Doctor', doctorSchema);
