const express = require('express');
const vaccineController = require('../controllers/vaccineController');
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
  vaccineController.getAll
);
router.post('/', requireRole(ROLES.ADMIN), vaccineController.create);

module.exports = router;
