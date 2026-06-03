const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/authAdmin');

const { getAllReports, getReportById, createReport } = require('../controllers/reportController');

router.get('/', protect, adminOnly, getAllReports);
router.get('/:id', protect, adminOnly, getReportById);
router.post('/', createReport);

module.exports = router;