const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getPublicDepartments,
  getDoctorById,
  getDoctorSlots,
  updateAvailability,
  getDoctorPatients,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/departments', getPublicDepartments);
router.get('/my-patients', protect, authorize('doctor'), getDoctorPatients);
router.put('/availability', protect, authorize('doctor'), updateAvailability);
router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/slots', getDoctorSlots);

module.exports = router;
