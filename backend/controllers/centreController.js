const centreService = require('../services/centreService');

async function getAll(req, res, next) {
  try {
    const centres = await centreService.listCentres();
    res.json(centres);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const centre = await centreService.createCentre(req.body);
    res.status(201).json(centre);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, create };
