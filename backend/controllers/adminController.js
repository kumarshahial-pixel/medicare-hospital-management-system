const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Department = require('../models/Department');
const Invoice = require('../models/Invoice');

// @desc    Get admin dashboard analytics & stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalPatients,
      totalApprovedDoctors,
      pendingDoctors,
      totalAppointments,
      paidInvoices,
      recentAppointments,
      appointmentsByStatusAgg,
    ] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments({ status: 'approved' }),
      Doctor.countDocuments({ status: 'pending' }),
      Appointment.countDocuments(),
      Invoice.find({ status: 'Paid' }).select('totalAmount paidAt createdAt'),
      Appointment.find()
        .populate({ path: 'patient', populate: { path: 'user', select: 'name' } })
        .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
        .sort({ createdAt: -1 })
        .limit(8),
      Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const totalRevenue = paidInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);

    // Monthly revenue breakdown for Recharts (last 6 months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueMap = new Map();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      revenueMap.set(key, { month: monthNames[d.getMonth()], revenue: 0, appointments: 0 });
    }

    paidInvoices.forEach((inv) => {
      const d = new Date(inv.paidAt || inv.createdAt);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      if (revenueMap.has(key)) {
        revenueMap.get(key).revenue += inv.totalAmount || 0;
      }
    });

    const allAppointmentsDates = await Appointment.find().select('createdAt');
    allAppointmentsDates.forEach((apt) => {
      const d = new Date(apt.createdAt);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      if (revenueMap.has(key)) {
        revenueMap.get(key).appointments += 1;
      }
    });

    const appointmentsByStatus = appointmentsByStatusAgg.map((item) => ({
      name: item._id,
      value: item.count,
    }));

    res.json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors: totalApprovedDoctors,
        pendingDoctors,
        totalAppointments,
        totalRevenue,
      },
      monthlyAnalytics: Array.from(revenueMap.values()),
      appointmentsByStatus,
      recentActivities: recentAppointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all doctors (including pending & rejected)
// @route   GET /api/admin/doctors
// @access  Private (Admin)
const getAllDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find()
      .populate('user', 'name email phone isActive createdAt')
      .populate('department', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, doctors });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a doctor registration
// @route   PATCH /api/admin/doctors/:id/status
// @access  Private (Admin)
const updateDoctorStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor status' });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate('user', 'name email')
      .populate('department', 'name');

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.json({
      success: true,
      message: `Doctor registration ${status}`,
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all patients
// @route   GET /api/admin/patients
// @access  Private (Admin)
const getAllPatients = async (req, res, next) => {
  try {
    const patients = await Patient.find()
      .populate('user', 'name email phone isActive createdAt')
      .sort({ createdAt: -1 });
    res.json({ success: true, patients });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status
// @route   PATCH /api/admin/users/:id/toggle-active
// @access  Private (Admin)
const toggleUserActive = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot deactivate an admin account' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'}`,
      isActive: user.isActive,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Manage departments
// @route   GET /api/admin/departments
// @access  Private (Admin)
const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json({ success: true, departments });
  } catch (error) {
    next(error);
  }
};

const createDepartment = async (req, res, next) => {
  try {
    const { name, description, icon, headDoctor } = req.body;
    if (!name || !description) {
      return res.status(400).json({ success: false, message: 'Department name and description are required' });
    }
    const department = await Department.create({
      name,
      description,
      icon: icon || 'Stethoscope',
      headDoctor: headDoctor || '',
    });
    res.status(201).json({ success: true, message: 'Department created', department });
  } catch (error) {
    next(error);
  }
};

const deleteDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findByIdAndDelete(req.params.id);
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, message: 'Department deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllDoctors,
  updateDoctorStatus,
  getAllPatients,
  toggleUserActive,
  getDepartments,
  createDepartment,
  deleteDepartment,
};
