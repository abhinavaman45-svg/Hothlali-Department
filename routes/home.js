const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getHomeContent, createHomeContent, updateHomeContent, deleteHomeContent } = require('../controllers/homeController');
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');

// Multer config for home images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `home-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const extname = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowed.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Public routes
router.get('/', getHomeContent);

// Admin routes
router.post('/', auth, requireAdmin, upload.single('image'), createHomeContent);
router.put('/:id', auth, requireAdmin, upload.single('image'), updateHomeContent);
router.delete('/:id', auth, requireAdmin, deleteHomeContent);

module.exports = router;
