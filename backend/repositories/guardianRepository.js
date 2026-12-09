const Guardian = require('../models/Guardian');
const { getNextId } = require('../utils/idHelper');

async function findAll() {
  return Guardian.find().sort({ guardianId: 1 }).lean();
}

async function findById(guardianId) {
  return Guardian.findOne({ guardianId: Number(guardianId) }).lean();
}

async function findByEmail(email) {
  if (!email) return null;
  const escaped = String(email).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Guardian.findOne({ email: new RegExp(`^${escaped}$`, 'i') }).lean();
}

async function create(data) {
  const guardianId = await getNextId(Guardian, 'guardianId');
  const guardian = new Guardian({ ...data, guardianId });
  return guardian.save();
}

module.exports = { findAll, findById, findByEmail, create };
