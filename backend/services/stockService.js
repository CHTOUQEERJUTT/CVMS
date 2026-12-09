const stockRepo = require('../repositories/stockRepository');
const centreRepo = require('../repositories/centreRepository');
const vaccineRepo = require('../repositories/vaccineRepository');
const AppError = require('../utils/AppError');
const { ROLES, isStaffRole } = require('../utils/constants');

async function listStock(user) {
  if (!user || ![ROLES.ADMIN, ROLES.CENTRE_INCHARGE, ROLES.STOCKKEEPER].includes(user.role)) {
    throw new AppError(
      'Forbidden: only admin, centre in-charge, or stockkeeper can view vaccine stock.',
      403
    );
  }

  const [stocks, centres, vaccines] = await Promise.all([
    stockRepo.findAll(),
    centreRepo.findAll(),
    vaccineRepo.findAll(),
  ]);

  const scopedStocks = isStaffRole(user.role)
    ? stocks.filter((row) => row.centreId === user.centreId)
    : stocks;

  const centreMap = new Map(centres.map((c) => [c.centreId, c.name]));
  const vaccineMap = new Map(vaccines.map((v) => [v.vaccineId, `${v.name} (${v.code})`]));

  return scopedStocks.map((row) => ({
    ...row,
    centreName: centreMap.get(row.centreId) || `Centre #${row.centreId}`,
    vaccineName: vaccineMap.get(row.vaccineId) || `Vaccine #${row.vaccineId}`,
  }));
}

async function addOrCreateStock(payload, user) {
  if (!user || ![ROLES.ADMIN, ROLES.STOCKKEEPER].includes(user.role)) {
    throw new AppError(
      'Forbidden: only STOCKKEEPER or ADMIN can add or update vaccine stock.',
      403
    );
  }

  const { centreId, vaccineId, quantity, expiryDate } = payload;
  const effectiveCentreId = user.role === ROLES.STOCKKEEPER && !centreId ? user.centreId : centreId;

  if (!effectiveCentreId || !vaccineId || quantity === undefined || !expiryDate) {
    throw new AppError('centreId, vaccineId, quantity, and expiryDate are required.', 400);
  }

  if (user.role === ROLES.STOCKKEEPER && Number(effectiveCentreId) !== user.centreId) {
    throw new AppError(
      'Forbidden: stockkeeper can only manage stock for their assigned centre.',
      403
    );
  }

  const qty = Number(quantity);
  if (Number.isNaN(qty) || qty < 0) {
    throw new AppError('Quantity cannot be negative.', 400);
  }

  const [centre, vaccine] = await Promise.all([
    centreRepo.findById(effectiveCentreId),
    vaccineRepo.findById(vaccineId),
  ]);

  if (!centre) {
    throw new AppError(`Centre #${effectiveCentreId} not found.`, 404);
  }
  if (!vaccine) {
    throw new AppError(`Vaccine #${vaccineId} not found.`, 404);
  }

  const existing = await stockRepo.findByCentreAndVaccine(effectiveCentreId, vaccineId);
  if (existing) {
    return stockRepo.updateQuantityByStockId(existing.stockId, qty, expiryDate);
  }

  return stockRepo.create({
    centreId: Number(effectiveCentreId),
    vaccineId: Number(vaccineId),
    quantity: qty,
    expiryDate,
  });
}

async function updateStockQuantity(stockId, payload, user) {
  if (!user || ![ROLES.ADMIN, ROLES.STOCKKEEPER].includes(user.role)) {
    throw new AppError(
      'Forbidden: only STOCKKEEPER or ADMIN can update vaccine stock.',
      403
    );
  }

  const { quantity, expiryDate } = payload;

  if (quantity === undefined || quantity === null || quantity === '') {
    throw new AppError('quantity is required.', 400);
  }

  const qty = Number(quantity);
  if (Number.isNaN(qty) || qty < 0) {
    throw new AppError('Quantity cannot be negative.', 400);
  }

  const existing = await stockRepo.findByStockId(stockId);
  if (!existing) {
    throw new AppError(`Stock record #${stockId} not found.`, 404);
  }

  if (user.role === ROLES.STOCKKEEPER && existing.centreId !== user.centreId) {
    throw new AppError(
      'Forbidden: stockkeeper can only update stock for their assigned centre.',
      403
    );
  }

  return stockRepo.updateQuantityByStockId(stockId, qty, expiryDate);
}

module.exports = { listStock, addOrCreateStock, updateStockQuantity };
