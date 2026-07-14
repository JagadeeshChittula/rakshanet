const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['hazard', 'sos'],
    required: [true, 'Report type is required']
  },
  category: {
    type: String,
    enum: ['fire', 'medical', 'infrastructure', 'crime', 'accident', 'other'],
    default: 'other'
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  description: {
    type: String,
    trim: true
  },
  mediaUrl: {
    type: String,
    default: null
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: [true, 'Location coordinates are required']
    }
  },
  address: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'claimed', 'resolved'],
    default: 'pending'
  },
  claimedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  resolvedAt: {
    type: Date,
    default: null
  },
  duplicateOf: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report',
    default: null
  },
  aiConfidence: {
    type: Number,
    default: null
  },
  aiProcessed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Critical — enables all $near geospatial queries on reports
reportSchema.index({ location: '2dsphere' });

// Compound index — speeds up frequent query: "all pending reports near me"
reportSchema.index({ status: 1, location: '2dsphere' });

module.exports = mongoose.model('Report', reportSchema);