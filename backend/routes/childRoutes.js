const express = require('express');
const childController = require('../controllers/childController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(requireAuth);
router.get('/', requireRole(ROLES.ADMIN, ROLES.GUARDIAN), childController.getAll);
router.post('/', requireRole(ROLES.ADMIN, ROLES.GUARDIAN), childController.create);

module.exports = router;
