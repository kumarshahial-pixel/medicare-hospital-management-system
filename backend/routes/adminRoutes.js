const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllDoctors,
  updateDoctorStatus,
  getAllPatients,
  toggleUserActive,
  getDepartments,
  createDepartment,
  deleteDepartment,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/doctors', getAllDoctors);
router.patch('/doctors/:id/status', updateDoctorStatus);
router.get('/patients', getAllPatients);
router.patch('/users/:id/toggle-active', toggleUserActive);
router.get('/departments', getDepartments);
router.post('/departments', createDepartment);
router.delete('/departments/:id', deleteDepartment);

module.exports = router;
