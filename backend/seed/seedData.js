require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Department = require('../models/Department');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const Prescription = require('../models/Prescription');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing database collections...');
    await Promise.all([
      User.deleteMany({}),
      Department.deleteMany({}),
      Doctor.deleteMany({}),
      Patient.deleteMany({}),
      Appointment.deleteMany({}),
      MedicalRecord.deleteMany({}),
      Prescription.deleteMany({}),
      Invoice.deleteMany({}),
      Payment.deleteMany({}),
    ]);

    // 1. Create Admin User (Demo Data)
    await User.create({
      name: 'Admin Administrator',
      email: 'admin@medicare.demo',
      password: 'Password123!',
      role: 'admin',
      phone: '+91 9800000001',
    });

    // 2. Create Departments
    const departments = await Department.insertMany([
      {
        name: 'Cardiology',
        slug: 'cardiology',
        description: 'Comprehensive heart and vascular care with modern diagnostics.',
        icon: 'HeartPulse',
        headDoctor: 'Dr. Aarav Mehta',
      },
      {
        name: 'Neurology',
        slug: 'neurology',
        description: 'Advanced diagnosis and treatment for brain and nervous system disorders.',
        icon: 'Brain',
        headDoctor: 'Dr. Priya Nair',
      },
      {
        name: 'Orthopedics',
        slug: 'orthopedics',
        description: 'Joint replacement, sports medicine, and bone fracture care.',
        icon: 'Bone',
        headDoctor: 'Dr. Vikram Singh',
      },
      {
        name: 'Pediatrics',
        slug: 'pediatrics',
        description: 'Compassionate healthcare for infants, children, and adolescents.',
        icon: 'Baby',
        headDoctor: 'Dr. Ananya Sharma',
      },
      {
        name: 'Dermatology',
        slug: 'dermatology',
        description: 'Clinical and cosmetic skin, hair, and nail treatments.',
        icon: 'Sparkles',
        headDoctor: 'Dr. Rohan Kapoor',
      },
      {
        name: 'General Medicine',
        slug: 'general-medicine',
        description: 'Primary care, preventive health checkups, and chronic disease management.',
        icon: 'Stethoscope',
        headDoctor: 'Dr. Sneha Iyer',
      },
    ]);

    // 3. Create Doctors (6 Approved + 1 Pending for Admin Approval Demo)
    const doctorSpecs = [
      {
        name: 'Dr. Aarav Mehta',
        email: 'aarav.mehta@medicare.demo',
        phone: '+91 9811100001',
        specialization: 'Cardiologist',
        deptIdx: 0,
        qualifications: 'MBBS, MD (Internal Medicine), DM (Cardiology)',
        experienceYears: 14,
        consultationFee: 900,
        licenseNumber: 'MCI-CARD-4021',
        bio: 'Senior interventional cardiologist specializing in preventive cardiology and echocardiography.',
        status: 'approved',
        rating: 4.9,
      },
      {
        name: 'Dr. Priya Nair',
        email: 'priya.nair@medicare.demo',
        phone: '+91 9811100002',
        specialization: 'Neurologist',
        deptIdx: 1,
        qualifications: 'MBBS, MD, DM (Neurology)',
        experienceYears: 11,
        consultationFee: 850,
        licenseNumber: 'MCI-NEUR-5190',
        bio: 'Specialist in migraine management, epilepsy, and stroke rehabilitation.',
        status: 'approved',
        rating: 4.8,
      },
      {
        name: 'Dr. Vikram Singh',
        email: 'vikram.singh@medicare.demo',
        phone: '+91 9811100003',
        specialization: 'Orthopedic Surgeon',
        deptIdx: 2,
        qualifications: 'MBBS, MS (Orthopedics)',
        experienceYears: 12,
        consultationFee: 800,
        licenseNumber: 'MCI-ORTH-3318',
        bio: 'Expert in arthroscopy, sports injuries, and minimally invasive joint care.',
        status: 'approved',
        rating: 4.8,
      },
      {
        name: 'Dr. Ananya Sharma',
        email: 'ananya.sharma@medicare.demo',
        phone: '+91 9811100004',
        specialization: 'Pediatrician',
        deptIdx: 3,
        qualifications: 'MBBS, MD (Pediatrics)',
        experienceYears: 9,
        consultationFee: 600,
        licenseNumber: 'MCI-PED-7742',
        bio: 'Dedicated child specialist focusing on immunization, nutrition, and developmental care.',
        status: 'approved',
        rating: 4.9,
      },
      {
        name: 'Dr. Rohan Kapoor',
        email: 'rohan.kapoor@medicare.demo',
        phone: '+91 9811100005',
        specialization: 'Dermatologist',
        deptIdx: 4,
        qualifications: 'MBBS, MD (Dermatology)',
        experienceYears: 8,
        consultationFee: 700,
        licenseNumber: 'MCI-DERM-6120',
        bio: 'Board-certified dermatologist treating acne, eczema, and clinical skin conditions.',
        status: 'approved',
        rating: 4.7,
      },
      {
        name: 'Dr. Sneha Iyer',
        email: 'sneha.iyer@medicare.demo',
        phone: '+91 9811100006',
        specialization: 'General Physician',
        deptIdx: 5,
        qualifications: 'MBBS, MD (General Medicine)',
        experienceYears: 10,
        consultationFee: 500,
        licenseNumber: 'MCI-GEN-8834',
        bio: 'Primary care physician focused on diabetes, hypertension, and holistic family health.',
        status: 'approved',
        rating: 4.8,
      },
      {
        name: 'Dr. Kabir Verma',
        email: 'kabir.verma@medicare.demo',
        phone: '+91 9811100007',
        specialization: 'Cardiologist',
        deptIdx: 0,
        qualifications: 'MBBS, MD, DNB (Cardiology)',
        experienceYears: 6,
        consultationFee: 750,
        licenseNumber: 'MCI-CARD-9911',
        bio: 'Non-invasive cardiologist awaiting final hospital credentialing.',
        status: 'pending',
        rating: 4.6,
      },
    ];

    const doctors = [];
    for (const spec of doctorSpecs) {
      const user = await User.create({
        name: spec.name,
        email: spec.email,
        password: 'Password123!',
        role: 'doctor',
        phone: spec.phone,
      });

      const doc = await Doctor.create({
        user: user._id,
        specialization: spec.specialization,
        department: departments[spec.deptIdx]._id,
        qualifications: spec.qualifications,
        experienceYears: spec.experienceYears,
        consultationFee: spec.consultationFee,
        licenseNumber: spec.licenseNumber,
        bio: spec.bio,
        status: spec.status,
        rating: spec.rating,
      });
      doctors.push(doc);
    }

    // 4. Create 10 Demo Patients
    const patientSpecs = [
      { name: 'Rahul Verma', email: 'rahul.verma@medicare.demo', gender: 'Male', bloodGroup: 'O+', city: 'New Delhi' },
      { name: 'Meera Joshi', email: 'meera.joshi@medicare.demo', gender: 'Female', bloodGroup: 'A+', city: 'Mumbai' },
      { name: 'Siddharth Rao', email: 'siddharth.rao@medicare.demo', gender: 'Male', bloodGroup: 'B+', city: 'Bengaluru' },
      { name: 'Kavita Desai', email: 'kavita.desai@medicare.demo', gender: 'Female', bloodGroup: 'AB+', city: 'Pune' },
      { name: 'Arjun Malhotra', email: 'arjun.malhotra@medicare.demo', gender: 'Male', bloodGroup: 'O-', city: 'Chandigarh' },
      { name: 'Neha Gupta', email: 'neha.gupta@medicare.demo', gender: 'Female', bloodGroup: 'A-', city: 'Jaipur' },
      { name: 'Rishi Kulkarni', email: 'rishi.kulkarni@medicare.demo', gender: 'Male', bloodGroup: 'B-', city: 'Hyderabad' },
      { name: 'Pooja Reddy', email: 'pooja.reddy@medicare.demo', gender: 'Female', bloodGroup: 'O+', city: 'Chennai' },
      { name: 'Aman Tiwari', email: 'aman.tiwari@medicare.demo', gender: 'Male', bloodGroup: 'A+', city: 'Lucknow' },
      { name: 'Divya Menon', email: 'divya.menon@medicare.demo', gender: 'Female', bloodGroup: 'B+', city: 'Kochi' },
    ];

    const patients = [];
    for (let i = 0; i < patientSpecs.length; i++) {
      const p = patientSpecs[i];
      const user = await User.create({
        name: p.name,
        email: p.email,
        password: 'Password123!',
        role: 'patient',
        phone: `+91 98222000${String(i + 1).padStart(2, '0')}`,
      });
      const pat = await Patient.create({
        user: user._id,
        dateOfBirth: new Date(1990 + (i % 10), i % 12, 10 + i),
        gender: p.gender,
        bloodGroup: p.bloodGroup,
        address: `${100 + i * 5} Health Avenue, ${p.city}`,
        emergencyContact: {
          name: 'Family Contact',
          phone: `+91 98333000${String(i + 1).padStart(2, '0')}`,
          relation: 'Spouse / Parent',
        },
        allergies: i % 2 === 0 ? ['Penicillin'] : [],
        chronicConditions: i % 3 === 0 ? ['Mild Hypertension'] : [],
      });
      patients.push(pat);
    }

    // 5. Create Sample Appointments, Invoices, Payments, Medical Records & Prescriptions
    const today = new Date();
    const formatDate = (offsetDays) => {
      const d = new Date(today);
      d.setDate(d.getDate() + offsetDays);
      return d.toISOString().split('T')[0];
    };

    const appointmentConfigs = [
      { patIdx: 0, docIdx: 0, date: formatDate(-12), slot: '10:00 AM', status: 'Completed', reason: 'Routine cardiac checkup & ECG', paid: true },
      { patIdx: 1, docIdx: 1, date: formatDate(-8), slot: '11:30 AM', status: 'Completed', reason: 'Recurring migraine headaches', paid: true },
      { patIdx: 2, docIdx: 2, date: formatDate(-5), slot: '02:00 PM', status: 'Completed', reason: 'Right knee pain after jogging', paid: true },
      { patIdx: 0, docIdx: 5, date: formatDate(0), slot: '09:30 AM', status: 'Confirmed', reason: 'Annual preventive health screening', paid: true },
      { patIdx: 3, docIdx: 3, date: formatDate(0), slot: '11:00 AM', status: 'Confirmed', reason: 'Pediatric vaccination & growth review', paid: false },
      { patIdx: 4, docIdx: 4, date: formatDate(1), slot: '03:30 PM', status: 'Pending', reason: 'Skin rash consultation', paid: false },
      { patIdx: 0, docIdx: 0, date: formatDate(2), slot: '10:30 AM', status: 'Confirmed', reason: 'Follow-up blood pressure review', paid: false },
      { patIdx: 5, docIdx: 5, date: formatDate(3), slot: '04:00 PM', status: 'Pending', reason: 'Seasonal flu and fatigue', paid: false },
      { patIdx: 6, docIdx: 1, date: formatDate(-2), slot: '01:00 PM', status: 'Cancelled', reason: 'Rescheduled due to travel', paid: false },
    ];

    const createdAppointments = [];
    for (let i = 0; i < appointmentConfigs.length; i++) {
      const cfg = appointmentConfigs[i];
      const doc = doctors[cfg.docIdx];
      const pat = patients[cfg.patIdx];

      const apt = await Appointment.create({
        patient: pat._id,
        doctor: doc._id,
        department: doc.department,
        appointmentDate: cfg.date,
        timeSlot: cfg.slot,
        reason: cfg.reason,
        symptoms: 'Mild discomfort reported during intake',
        status: cfg.status,
        consultationFee: doc.consultationFee,
      });
      createdAppointments.push(apt);

      const inv = await Invoice.create({
        invoiceNumber: `INV-2026-${String(1001 + i)}`,
        patient: pat._id,
        doctor: doc._id,
        appointment: apt._id,
        items: [{ description: `Consultation Fee - ${doc.specialization}`, amount: doc.consultationFee }],
        subtotal: doc.consultationFee,
        tax: 0,
        totalAmount: doc.consultationFee,
        status: cfg.paid ? 'Paid' : 'Unpaid',
        paidAt: cfg.paid ? new Date() : undefined,
      });

      if (cfg.paid) {
        await Payment.create({
          invoice: inv._id,
          patient: pat._id,
          appointment: apt._id,
          amount: doc.consultationFee,
          currency: 'INR',
          paymentMethod: 'razorpay_test_mode',
          razorpayOrderId: `order_test_seed_${1000 + i}`,
          razorpayPaymentId: `pay_test_seed_${1000 + i}`,
          razorpaySignature: 'verified_seed_signature',
          status: 'Verified',
          verifiedAt: new Date(),
        });
      }
    }

    // 6. Create Sample Medical Records & Prescriptions for completed appointments
    await MedicalRecord.create([
      {
        patient: patients[0]._id,
        doctor: doctors[0]._id,
        appointment: createdAppointments[0]._id,
        title: '12-Lead ECG & Cardiac Evaluation',
        recordType: 'Diagnosis',
        diagnosis: 'Normal Sinus Rhythm, Mild Borderline Hypertension',
        symptoms: 'Occasional mild fatigue',
        testResults: 'BP: 132/84 mmHg, HR: 74 bpm, ECG: Normal Sinus Rhythm',
        doctorNotes: 'Recommended low-sodium diet, 30 min daily brisk walking, and follow-up in 2 weeks.',
      },
      {
        patient: patients[1]._id,
        doctor: doctors[1]._id,
        appointment: createdAppointments[1]._id,
        title: 'Neurological Consultation & Migraine Assessment',
        recordType: 'Diagnosis',
        diagnosis: 'Episodic Migraine without Aura',
        symptoms: 'Unilateral throbbing headache with light sensitivity',
        testResults: 'Neurological exam normal, Cranial nerves intact',
        doctorNotes: 'Maintain headache diary and avoid bright screen strain.',
      },
      {
        patient: patients[2]._id,
        doctor: doctors[2]._id,
        appointment: createdAppointments[2]._id,
        title: 'Knee X-Ray & Orthopedic Assessment',
        recordType: 'Imaging',
        diagnosis: 'Mild Patellar Tendinitis',
        symptoms: 'Anterior knee pain on stairs',
        testResults: 'X-Ray Right Knee: No fracture, joint space preserved',
        doctorNotes: 'Ice compression twice daily and physiotherapy for 2 weeks.',
      },
    ]);

    await Prescription.create([
      {
        patient: patients[0]._id,
        doctor: doctors[0]._id,
        appointment: createdAppointments[0]._id,
        diagnosis: 'Mild Borderline Hypertension',
        medicines: [
          {
            name: 'Telmisartan 20mg',
            dosage: '20 mg',
            frequency: 'Once daily (Morning)',
            duration: '30 days',
            instructions: 'Take after breakfast with water',
          },
          {
            name: 'Omega-3 Fatty Acid',
            dosage: '1000 mg',
            frequency: 'Once daily (Night)',
            duration: '30 days',
            instructions: 'Take after dinner',
          },
        ],
        generalInstructions: 'Monitor blood pressure twice weekly and reduce salt intake.',
        followUpDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      },
      {
        patient: patients[1]._id,
        doctor: doctors[1]._id,
        appointment: createdAppointments[1]._id,
        diagnosis: 'Episodic Migraine',
        medicines: [
          {
            name: 'Sumatriptan 50mg',
            dosage: '50 mg',
            frequency: 'SOS (At headache onset)',
            duration: '15 days',
            instructions: 'Do not exceed 2 tablets in 24 hours',
          },
          {
            name: 'Naproxen 250mg',
            dosage: '250 mg',
            frequency: 'Twice daily if needed',
            duration: '5 days',
            instructions: 'Take after meals',
          },
        ],
        generalInstructions: 'Stay hydrated and ensure 7-8 hours of regular sleep.',
      },
    ]);

    console.log('--------------------------------------------------');
    console.log('MediCare Demo Database Seeded Successfully!');
    console.log('Demo Accounts (Local Development Only):');
    console.log('  Admin   : admin@medicare.demo / Password123!');
    console.log('  Doctor  : aarav.mehta@medicare.demo / Password123!');
    console.log('  Patient : rahul.verma@medicare.demo / Password123!');
    console.log('--------------------------------------------------');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
