const Centre = require('../models/Centre');
const { getNextId } = require('../utils/idHelper');

async function findAll() {
  return Centre.find().sort({ centreId: 1 }).lean();
}

async function findById(centreId) {
  return Centre.findOne({ centreId: Number(centreId) }).lean();
}

async function create(data) {
  const centreId = await getNextId(Centre, 'centreId');
  const centre = new Centre({ ...data, centreId });
  return centre.save();
}

module.exports = { findAll, findById, create };
