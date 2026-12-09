const guardianService = require('../services/guardianService');

async function getAll(req, res, next) {
  try {
    const guardians = await guardianService.listGuardians(req.user);
    res.json(guardians);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const guardian = await guardianService.createGuardian(req.body, req.user);
    res.status(201).json(guardian);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, create };
