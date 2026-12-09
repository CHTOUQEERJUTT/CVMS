const express = require('express');
const stockController = require('../controllers/stockController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(requireAuth);
router.get(
  '/',
  requireRole(ROLES.ADMIN, ROLES.CENTRE_INCHARGE, ROLES.STOCKKEEPER),
  stockController.getAll
);
router.post('/', requireRole(ROLES.ADMIN, ROLES.STOCKKEEPER), stockController.createOrSet);
router.put('/:stockId', requireRole(ROLES.ADMIN, ROLES.STOCKKEEPER), stockController.updateQuantity);

module.exports = router;
