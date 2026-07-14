const Report = require('../models/Report');
const Resource = require('../models/Resource');

// @route   POST /api/reports
// @desc    Create a new hazard report or SOS
// @access  Private (any logged in user)
const createReport = async (req, res) => {
  try {
    const { type, category, description, coordinates, address } = req.body;

    // coordinates comes in as a string from form data — parse it
    const parsedCoordinates = JSON.parse(coordinates);

    const report = await Report.create({
      reportedBy: req.user.id,
      type,
      category,
      description,
      address,
      location: {
        type: 'Point',
        coordinates: parsedCoordinates // [longitude, latitude]
      },
      mediaUrl: req.file ? req.file.path : null // Cloudinary URL if file uploaded
    });

    // Find 3 nearest resources matching the report category
    const categoryToResource = {
      fire: 'fire',
      medical: 'hospital',
      crime: 'police',
      accident: 'ambulance',
      infrastructure: 'electricity',
      other: 'police'
    };

    const nearestResources = await Resource.find({
      category: categoryToResource[category] || 'police',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: parsedCoordinates
          },
          $maxDistance: 10000 // within 10km
        }
      }
    }).limit(3);

    res.status(201).json({
      message: 'Report created successfully',
      report,
      nearestResources
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/reports
// @desc    Get all pending reports (for responder dashboard)
// @access  Private (responders and admins only)
const getReports = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 10000 } = req.query;

    let query = { status: 'pending', duplicateOf: null };

    // If location provided, filter by proximity
    if (longitude && latitude) {
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      };
    }

    const reports = await Report.find(query)
      .populate('reportedBy', 'name phone') // only get name and phone, not password
      .sort({ createdAt: -1 });

    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/reports/:id
// @desc    Get a single report with full details
// @access  Private
const getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reportedBy', 'name phone email')
      .populate('claimedBy', 'name phone');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/reports/my
// @desc    Get all reports made by the logged in citizen
// @access  Private
const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ reportedBy: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReport, getReports, getReportById, getMyReports };