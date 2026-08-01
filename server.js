const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const connectDB = require('./config/db');
const Admin = require('./models/Admin');

const app = express();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(uploadsDir));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/events', require('./routes/events'));
app.use('/api/memories', require('./routes/memories'));
app.use('/api/members', require('./routes/members'));
app.use('/api/rules', require('./routes/rules'));
app.use('/api/home', require('./routes/home'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Hothlali Department API is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size is too large.' });
    }
    return res.status(400).json({ message: err.message });
  }

  if (err.message) {
    return res.status(400).json({ message: err.message });
  }

  res.status(500).json({ message: 'Internal server error.' });
});

// Seed default admin on first run
const seedAdmin = async () => {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      const admin = new Admin({
        username: 'admin',
        password: hashedPassword
      });

      await admin.save();
      console.log('==============================================');
      console.log('  Default Admin Created!');
      console.log('  Username: admin');
      console.log('  Password: admin123');
      console.log('  ⚠️  CHANGE THIS PASSWORD AFTER FIRST LOGIN!');
      console.log('==============================================');
    }
  } catch (error) {
    console.error('Admin seeding error:', error);
  }
};

// Start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  seedAdmin();
  app.listen(PORT, () => {
    console.log(`\n🚀 Hothlali Department Server running on port ${PORT}`);
    console.log(`📁 Frontend: http://localhost:${PORT}`);
    console.log(`🔌 API: http://localhost:${PORT}/api\n`);
  });
});
