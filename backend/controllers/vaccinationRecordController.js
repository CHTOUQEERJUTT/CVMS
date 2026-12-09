const vaccinationRecordService = require('../services/vaccinationRecordService');

async function getAll(req, res, next) {
  try {
    const records = await vaccinationRecordService.listVaccinationRecords(req.user);
    res.json(records);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll };
