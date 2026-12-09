const staffService = require('../services/staffService');

async function getAll(req, res, next) {
  try {
    const staff = await staffService.listStaff(req.query.centreId);
    res.json(staff);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const staff = await staffService.createStaff(req.body);
    res.status(201).json(staff);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, create };
