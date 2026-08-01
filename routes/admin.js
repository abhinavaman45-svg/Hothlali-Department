const express = require('express');
const router = express.Router();
const { getRequests, approveRequest, rejectRequest } = require('../controllers/adminController');
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');

// All admin routes require authentication + admin role
router.use(auth, requireAdmin);

router.get('/requests', getRequests);
router.put('/requests/:id/approve', approveRequest);
router.put('/requests/:id/reject', rejectRequest);

module.exports = router;
