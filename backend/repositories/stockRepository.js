const CentreVaccineStock = require('../models/CentreVaccineStock');
const { getNextId } = require('../utils/idHelper');

async function findAll() {
  return CentreVaccineStock.find().sort({ centreId: 1, vaccineId: 1 }).lean();
}

async function findByCentreAndVaccine(centreId, vaccineId) {
  return CentreVaccineStock.findOne({
    centreId: Number(centreId),
    vaccineId: Number(vaccineId),
  }).lean();
}

async function findByStockId(stockId) {
  return CentreVaccineStock.findOne({ stockId: Number(stockId) }).lean();
}

async function create(data) {
  const stockId = await getNextId(CentreVaccineStock, 'stockId');
  const stock = new CentreVaccineStock({
    ...data,
    stockId,
    updatedAt: new Date(),
  });
  return stock.save();
}

async function updateQuantityByStockId(stockId, quantity, expiryDate) {
  const updateFields = { quantity: Number(quantity), updatedAt: new Date() };
  if (expiryDate) {
    updateFields.expiryDate = expiryDate;
  }
  return CentreVaccineStock.findOneAndUpdate(
    { stockId: Number(stockId) },
    { $set: updateFields },
    { new: true, runValidators: true }
  ).lean();
}

// Conditional atomic decrement prevents stock from ever dropping below 0
async function decrementIfAvailable(centreId, vaccineId) {
  return CentreVaccineStock.findOneAndUpdate(
    {
      centreId: Number(centreId),
      vaccineId: Number(vaccineId),
      quantity: { $gt: 0 },
    },
    {
      $inc: { quantity: -1 },
      $set: { updatedAt: new Date() },
    },
    { new: true }
  ).lean();
}

async function incrementStock(centreId, vaccineId) {
  return CentreVaccineStock.findOneAndUpdate(
    {
      centreId: Number(centreId),
      vaccineId: Number(vaccineId),
    },
    {
      $inc: { quantity: 1 },
      $set: { updatedAt: new Date() },
    },
    { new: true }
  ).lean();
}

module.exports = {
  findAll,
  findByCentreAndVaccine,
  findByStockId,
  create,
  updateQuantityByStockId,
  decrementIfAvailable,
  incrementStock,
};
