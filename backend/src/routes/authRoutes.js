const express = require('express');
const { login, updateAccount } = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { asyncHandler } = require('../utils/errorHandler');
const router = express.Router();
router.post('/login', asyncHandler(login));
router.patch('/account', authenticate, requireRole('OWNER'), asyncHandler(updateAccount));
module.exports = router;
