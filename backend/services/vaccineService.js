const vaccineRepo = require('../repositories/vaccineRepository');
const AppError = require('../utils/AppError');

async function listVaccines() {
  return vaccineRepo.findAll();
}

async function createVaccine(payload) {
  const { name, code, dosesRequired, minAgeDays, intervalDays } = payload;

  if (!name || !code) {
    throw new AppError('name and code are required.', 400);
  }

  return vaccineRepo.create({
    name,
    code,
    dosesRequired: dosesRequired ? Number(dosesRequired) : 1,
    minAgeDays: minAgeDays !== undefined ? Number(minAgeDays) : 0,
    intervalDays: intervalDays !== undefined ? Number(intervalDays) : 0,
  });
}

module.exports = { listVaccines, createVaccine };
