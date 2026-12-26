const express = require('express');
const router = express.Router();
const {
  createPrescription,
  getPrescriptions,
  downloadPrescriptionPDF,
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('doctor'), createPrescription);
router.get('/', protect, getPrescriptions);
router.get('/:id/pdf', protect, downloadPrescriptionPDF);

module.exports = router;
