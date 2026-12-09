const childService = require('../services/childService');

async function getAll(req, res, next) {
  try {
    const children = await childService.listChildren(req.query.guardianId, req.user);
    res.json(children);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const child = await childService.createChild(req.body, req.user);
    res.status(201).json(child);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, create };
