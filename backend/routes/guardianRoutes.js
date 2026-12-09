const express = require('express');
const guardianController = require('../controllers/guardianController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(requireAuth);
router.get('/', requireRole(ROLES.ADMIN, ROLES.GUARDIAN), guardianController.getAll);
router.post('/', requireRole(ROLES.ADMIN), guardianController.create);

module.exports = router;
