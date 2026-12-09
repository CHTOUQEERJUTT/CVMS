const Vaccine = require('../models/Vaccine');
const { getNextId } = require('../utils/idHelper');

async function findAll() {
  return Vaccine.find().sort({ vaccineId: 1 }).lean();
}

async function findById(vaccineId) {
  return Vaccine.findOne({ vaccineId: Number(vaccineId) }).lean();
}

async function create(data) {
  const vaccineId = await getNextId(Vaccine, 'vaccineId');
  const vaccine = new Vaccine({ ...data, vaccineId });
  return vaccine.save();
}

module.exports = { findAll, findById, create };
