const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const { sendPasswordResetEmail } = require('../services/emailService');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// @desc    Register a new patient
// @route   POST /api/auth/register/patient
// @access  Public
const registerPatient = async (req, res, next) => {
  try {
    const { name, email, password, phone, dateOfBirth, gender, bloodGroup, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'patient',
      phone: phone || '',
    });

    const patient = await Patient.create({
      user: user._id,
      dateOfBirth: dateOfBirth || undefined,
      gender: gender || 'Prefer not to say',
      bloodGroup: bloodGroup || 'Unknown',
      address: address || '',
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Patient registered successfully',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
      profile: patient,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new doctor (pending admin approval)
// @route   POST /api/auth/register/doctor
// @access  Public
const registerDoctor = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      specialization,
      departmentId,
      qualifications,
      experienceYears,
      consultationFee,
      licenseNumber,
      bio,
    } = req.body;

    if (!name || !email || !password || !specialization || !departmentId || !qualifications || !licenseNumber) {
      return res.status(400).json({
        success: false,
        message: 'All required professional fields (name, email, password, specialization, department, qualifications, license number) must be provided',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Selected department not found' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'doctor',
      phone: phone || '',
    });

    const doctor = await Doctor.create({
      user: user._id,
      specialization,
      department: department._id,
      qualifications,
      experienceYears: Number(experienceYears) || 1,
      consultationFee: Number(consultationFee) || 500,
      licenseNumber,
      bio: bio || '',
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Doctor registration submitted. Your account is pending administrator approval.',
      doctor: {
        _id: doctor._id,
        status: doctor.status,
        specialization: doctor.specialization,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account is deactivated. Please contact admin.' });
    }

    let profile = null;
    if (user.role === 'doctor') {
      profile = await Doctor.findOne({ user: user._id }).populate('department', 'name slug');
      if (!profile) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      if (profile.status === 'pending') {
        return res.status(403).json({
          success: false,
          message: 'Your doctor registration is still pending admin approval.',
        });
      }
      if (profile.status === 'rejected') {
        return res.status(403).json({
          success: false,
          message: 'Your doctor registration was rejected by the administrator.',
        });
      }
    } else if (user.role === 'patient') {
      profile = await Patient.findOne({ user: user._id });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
      },
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated user & profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    let profile = null;
    if (req.user.role === 'doctor') {
      profile = await Doctor.findOne({ user: req.user._id }).populate('department', 'name slug');
    } else if (req.user.role === 'patient') {
      profile = await Patient.findOne({ user: req.user._id });
    }

    res.json({
      success: true,
      user: req.user,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, ...profileFields } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    await user.save();

    let profile = null;
    if (user.role === 'patient') {
      profile = await Patient.findOneAndUpdate(
        { user: user._id },
        {
          $set: {
            ...(profileFields.dateOfBirth !== undefined && { dateOfBirth: profileFields.dateOfBirth }),
            ...(profileFields.gender !== undefined && { gender: profileFields.gender }),
            ...(profileFields.bloodGroup !== undefined && { bloodGroup: profileFields.bloodGroup }),
            ...(profileFields.address !== undefined && { address: profileFields.address }),
            ...(profileFields.emergencyContact !== undefined && { emergencyContact: profileFields.emergencyContact }),
            ...(profileFields.allergies !== undefined && { allergies: profileFields.allergies }),
            ...(profileFields.chronicConditions !== undefined && { chronicConditions: profileFields.chronicConditions }),
          },
        },
        { new: true, runValidators: true }
      );
    } else if (user.role === 'doctor') {
      profile = await Doctor.findOneAndUpdate(
        { user: user._id },
        {
          $set: {
            ...(profileFields.bio !== undefined && { bio: profileFields.bio }),
            ...(profileFields.qualifications !== undefined && { qualifications: profileFields.qualifications }),
            ...(profileFields.experienceYears !== undefined && { experienceYears: Number(profileFields.experienceYears) }),
            ...(profileFields.consultationFee !== undefined && { consultationFee: Number(profileFields.consultationFee) }),
          },
        },
        { new: true, runValidators: true }
      ).populate('department', 'name slug');
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
      },
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password request
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Security: return generic success message to prevent user enumeration
      return res.json({
        success: true,
        message: 'If an account with that email exists, password reset instructions have been sent.',
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    res.json({
      success: true,
      message: 'If an account with that email exists, password reset instructions have been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password with token
// @route   POST /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password has been reset successfully. You can now log in.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerPatient,
  registerDoctor,
  login,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
};
