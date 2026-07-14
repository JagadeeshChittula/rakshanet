const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary with your account credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Define where and how files are stored in Cloudinary
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'rakshanet/reports',       // files go into this folder in your Cloudinary account
    allowed_formats: ['jpg', 'jpeg', 'png', 'mp3', 'wav', 'webm'], // images + audio for SOS
    resource_type: 'auto'              // auto-detect whether it's an image or audio file
  }
});

// Multer middleware — intercepts file uploads before they reach your controller
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // max 10MB per file
});

module.exports = { upload, cloudinary };