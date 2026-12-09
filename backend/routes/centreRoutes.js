const express = require('express');
const centreController = require('../controllers/centreController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(requireAuth);
router.get(
  '/',
  requireRole(
    ROLES.ADMIN,
    ROLES.GUARDIAN,
    ROLES.CENTRE_INCHARGE,
    ROLES.MEDICAL,
    ROLES.STOCKKEEPER
  ),
  centreController.getAll
);
router.post('/', requireRole(ROLES.ADMIN), centreController.create);

module.exports = router;
