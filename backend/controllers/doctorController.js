const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Department = require('../models/Department');

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const generateTimeSlots = (startTime, endTime, slotDuration) => {
  const slots = [];
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  let currentMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  while (currentMinutes + slotDuration <= endMinutes) {
    const h = Math.floor(currentMinutes / 60);
    const m = currentMinutes % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    const formatted = `${String(displayH).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
    slots.push(formatted);
    currentMinutes += slotDuration;
  }
  return slots;
};

// @desc    Get all approved doctors (with search & specialization/department filters)
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res, next) => {
  try {
    const { q, specialization, department } = req.query;
    const filter = { status: 'approved' };

    if (specialization && specialization !== 'All') {
      filter.specialization = { $regex: specialization, $options: 'i' };
    }
    if (department && department !== 'All') {
      filter.department = department;
    }

    let doctors = await Doctor.find(filter)
      .populate('user', 'name email phone avatar')
      .populate('department', 'name slug icon')
      .sort({ rating: -1, experienceYears: -1 });

    if (q) {
      const search = q.toLowerCase();
      doctors = doctors.filter(
        (doc) =>
          doc.user?.name?.toLowerCase().includes(search) ||
          doc.specialization?.toLowerCase().includes(search) ||
          doc.department?.name?.toLowerCase().includes(search)
      );
    }

    res.json({ success: true, count: doctors.length, doctors });
  } catch (error) {
    next(error);
  }
};

// @desc    Get public departments
// @route   GET /api/doctors/departments
// @access  Public
const getPublicDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, departments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single doctor profile
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'name email phone avatar')
      .populate('department', 'name slug description');

    if (!doctor || doctor.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.json({ success: true, doctor });
  } catch (error) {
    next(error);
  }
};

// @desc    Get available time slots for a doctor on a given date
// @route   GET /api/doctors/:id/slots?date=YYYY-MM-DD
// @access  Public
const getDoctorSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ success: false, message: 'Valid date (YYYY-MM-DD) is required' });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor || doctor.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const [year, month, day] = date.split('-').map(Number);
    const dateObj = new Date(Date.UTC(year, month - 1, day));
    const dayName = DAY_NAMES[dateObj.getUTCDay()];

    const daySchedule = doctor.availability.find((slot) => slot.day === dayName);
    if (!daySchedule) {
      return res.json({ success: true, date, day: dayName, slots: [], bookedSlots: [] });
    }

    const allSlots = generateTimeSlots(
      daySchedule.startTime,
      daySchedule.endTime,
      daySchedule.slotDuration || 30
    );

    const existingAppointments = await Appointment.find({
      doctor: doctor._id,
      appointmentDate: date,
      status: { $in: ['Pending', 'Confirmed', 'Completed'] },
    }).select('timeSlot');

    const bookedSlots = existingAppointments.map((a) => a.timeSlot);
    const availableSlots = allSlots.map((slot) => ({
      time: slot,
      isBooked: bookedSlots.includes(slot),
    }));

    res.json({
      success: true,
      date,
      day: dayName,
      slots: availableSlots,
      bookedSlots,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor's own weekly availability
// @route   PUT /api/doctors/availability
// @access  Private (Doctor)
const updateAvailability = async (req, res, next) => {
  try {
    const { availability } = req.body;
    if (!Array.isArray(availability)) {
      return res.status(400).json({ success: false, message: 'Availability must be an array of day schedules' });
    }

    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { $set: { availability } },
      { new: true, runValidators: true }
    );

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    res.json({
      success: true,
      message: 'Availability schedule updated successfully',
      availability: doctor.availability,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patients associated with the logged-in doctor
// @route   GET /api/doctors/my-patients
// @access  Private (Doctor)
const getDoctorPatients = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    const appointments = await Appointment.find({ doctor: doctor._id })
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email phone' },
      })
      .sort({ createdAt: -1 });

    const patientMap = new Map();
    appointments.forEach((apt) => {
      if (apt.patient && !patientMap.has(String(apt.patient._id))) {
        patientMap.set(String(apt.patient._id), {
          ...apt.patient.toObject(),
          lastVisit: apt.appointmentDate,
          lastStatus: apt.status,
        });
      }
    });

    res.json({ success: true, patients: Array.from(patientMap.values()) });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  getPublicDepartments,
  getDoctorById,
  getDoctorSlots,
  updateAvailability,
  getDoctorPatients,
};
