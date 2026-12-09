const Child = require('../models/Child');
const { getNextId } = require('../utils/idHelper');

async function findAll(filter = {}) {
  return Child.find(filter).sort({ childId: 1 }).lean();
}

async function findById(childId) {
  return Child.findOne({ childId: Number(childId) }).lean();
}

async function create(data) {
  const childId = await getNextId(Child, 'childId');
  const child = new Child({ ...data, childId });
  return child.save();
}

module.exports = { findAll, findById, create };
