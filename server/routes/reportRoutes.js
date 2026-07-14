const express = require('express');
const router = express.Router();
const {
  createReport,
  getReports,
  getReportById,
  getMyReports
} = require('../controllers/reportController');
const { protect, requireRole, requireVerified } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

// Create a report — any logged in user, optional image upload
router.post('/', protect, upload.single('media'), createReport);

// Get all pending reports — only verified responders and admins
router.get('/', protect, requireRole('responder', 'admin'), requireVerified, getReports);

// Get my own reports — any citizen
router.get('/my', protect, getMyReports);

// Get a single report by ID
router.get('/:id', protect, getReportById);

module.exports = router;