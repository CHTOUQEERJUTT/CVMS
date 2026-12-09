const Staff = require('../models/Staff');
const { getNextId } = require('../utils/idHelper');

async function findAll(filter = {}) {
  return Staff.find(filter).sort({ staffId: 1 }).lean();
}

async function findById(staffId) {
  return Staff.findOne({ staffId: Number(staffId) }).lean();
}

async function findByEmail(email) {
  if (!email) return null;
  const escaped = String(email).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Staff.findOne({ email: new RegExp(`^${escaped}$`, 'i') }).lean();
}

async function findFirstByCentre(centreId) {
  return Staff.findOne({ centreId: Number(centreId), status: 'ACTIVE' })
    .sort({ staffId: 1 })
    .lean();
}

async function create(data) {
  const staffId = await getNextId(Staff, 'staffId');
  const staff = new Staff({ ...data, staffId });
  return staff.save();
}

module.exports = { findAll, findById, findByEmail, findFirstByCentre, create };
