const express = require('express');
const router = express.Router();
const { getRules, createRule, updateRule, deleteRule } = require('../controllers/ruleController');
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');

// Public routes
router.get('/', getRules);

// Admin routes
router.post('/', auth, requireAdmin, createRule);
router.put('/:id', auth, requireAdmin, updateRule);
router.delete('/:id', auth, requireAdmin, deleteRule);

module.exports = router;
