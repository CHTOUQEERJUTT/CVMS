const express = require('express');
const appointmentController = require('../controllers/appointmentController');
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
  appointmentController.getAll
);
router.get(
  '/availability',
  requireRole(
    ROLES.ADMIN,
    ROLES.GUARDIAN,
    ROLES.CENTRE_INCHARGE,
    ROLES.MEDICAL,
    ROLES.STOCKKEEPER
  ),
  appointmentController.getAvailability
);
router.post('/', requireRole(ROLES.ADMIN, ROLES.GUARDIAN), appointmentController.create);
router.patch(
  '/:appointmentId/status',
  requireRole(ROLES.ADMIN, ROLES.CENTRE_INCHARGE, ROLES.MEDICAL),
  appointmentController.updateStatus
);

module.exports = router;
