const centreRepo = require('../repositories/centreRepository');
const staffRepo = require('../repositories/staffRepository');
const AppError = require('../utils/AppError');

async function listCentres() {
  return centreRepo.findAll();
}

async function createCentre(payload) {
  const { name, branchCode, address, status, dailyCapacity, inchargeStaffId } = payload;

  if (!name || !branchCode || !address) {
    throw new AppError('name, branchCode, and address are required.', 400);
  }

  if (inchargeStaffId !== undefined && inchargeStaffId !== null && inchargeStaffId !== '') {
    const staff = await staffRepo.findById(inchargeStaffId);
    if (!staff) {
      throw new AppError(`Incharge staff #${inchargeStaffId} not found.`, 404);
    }
  }

  return centreRepo.create({
    name,
    branchCode,
    address,
    status: status || 'ACTIVE',
    dailyCapacity: dailyCapacity ? Number(dailyCapacity) : 50,
    inchargeStaffId: inchargeStaffId ? Number(inchargeStaffId) : null,
  });
}

module.exports = { listCentres, createCentre };
