const Admin = require('../models/Admin');
const { getNextId } = require('../utils/idHelper');

async function findById(adminId) {
  return Admin.findOne({ adminId: Number(adminId) }).lean();
}

async function findByEmail(email) {
  if (!email) return null;
  return Admin.findOne({ email: String(email).trim().toLowerCase() }).lean();
}

async function create(data) {
  const adminId = await getNextId(Admin, 'adminId');
  const admin = new Admin({ ...data, adminId });
  return admin.save();
}

module.exports = { findById, findByEmail, create };
