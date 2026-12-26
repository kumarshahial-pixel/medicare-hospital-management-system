const express = require('express');
const router = express.Router();
const {
  createMedicalRecord,
  getMedicalRecords,
} = require('../controllers/medicalRecordController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/', protect, authorize('doctor'), upload.single('reportFile'), createMedicalRecord);
router.get('/', protect, getMedicalRecords);

module.exports = router;
