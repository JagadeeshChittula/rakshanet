const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Resource name is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['police', 'fire', 'hospital', 'electricity', 'water', 'ambulance'],
    required: [true, 'Category is required']
  },
  contactNumber: {
    type: String,
    required: [true, 'Contact number is required'],
    trim: true
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: [true, 'Coordinates are required']
    }
  },
  is24x7: {
    type: Boolean,
    default: false
  },
  additionalInfo: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

resourceSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Resource', resourceSchema);