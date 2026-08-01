const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getMemories, createMemory, updateMemory, deleteMemory } = require('../controllers/memoryController');
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');

// Multer config for memories (images + videos)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `memory-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB for videos
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|mp4|webm|mov/;
    const extname = allowed.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed'));
    }
  }
});

// Public routes
router.get('/', getMemories);

// Admin routes
router.post('/', auth, requireAdmin, upload.single('media'), createMemory);
router.put('/:id', auth, requireAdmin, upload.single('media'), updateMemory);
router.delete('/:id', auth, requireAdmin, deleteMemory);

module.exports = router;
