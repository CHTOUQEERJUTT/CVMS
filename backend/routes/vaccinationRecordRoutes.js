const express = require('express');
const vaccinationRecordController = require('../controllers/vaccinationRecordController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(requireAuth);
router.get(
  '/',
  requireRole(ROLES.ADMIN, ROLES.GUARDIAN, ROLES.CENTRE_INCHARGE, ROLES.MEDICAL),
  vaccinationRecordController.getAll
);

module.exports = router;
