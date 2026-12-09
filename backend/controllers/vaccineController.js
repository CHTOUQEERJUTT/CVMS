const vaccineService = require('../services/vaccineService');

async function getAll(req, res, next) {
  try {
    const vaccines = await vaccineService.listVaccines();
    res.json(vaccines);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const vaccine = await vaccineService.createVaccine(req.body);
    res.status(201).json(vaccine);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, create };
