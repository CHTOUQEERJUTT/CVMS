const express = require('express');
const staffController = require('../controllers/staffController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(requireAuth);
router.get('/', requireRole(ROLES.ADMIN), staffController.getAll);
router.post('/', requireRole(ROLES.ADMIN), staffController.create);

module.exports = router;
