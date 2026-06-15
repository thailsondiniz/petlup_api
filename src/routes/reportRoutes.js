const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/authAdmin');

const { getAllReports, getReportById, createReport, getDashboardStats, updateReportStatus } = require('../controllers/reportController');

router.get('/', protect, adminOnly, getAllReports);
router.get('/stats/dashboard', protect, adminOnly, getDashboardStats);
router.get('/:id', protect, adminOnly, getReportById);
router.post('/', createReport);
router.put('/:id', protect, adminOnly, updateReportStatus);

module.exports = router;