const express = require('express');
const router = express.Router();
const { getMembers, getMember, createMember, updateMember, deleteMember } = require('../controllers/memberController');
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');

// Public routes
router.get('/', getMembers);
router.get('/:id', getMember);

// Admin routes
router.post('/', auth, requireAdmin, createMember);
router.put('/:id', auth, requireAdmin, updateMember);
router.delete('/:id', auth, requireAdmin, deleteMember);

module.exports = router;
