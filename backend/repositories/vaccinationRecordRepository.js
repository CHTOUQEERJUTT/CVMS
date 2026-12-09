const VaccinationRecord = require('../models/VaccinationRecord');
const { getNextId } = require('../utils/idHelper');

async function findAll() {
  return VaccinationRecord.find().sort({ recordId: -1 }).lean();
}

async function findByAppointmentId(appointmentId) {
  return VaccinationRecord.findOne({ appointmentId: Number(appointmentId) }).lean();
}

async function countByChildAndVaccine(childId, vaccineId) {
  return VaccinationRecord.countDocuments({
    childId: Number(childId),
    vaccineId: Number(vaccineId),
  });
}

async function create(data) {
  const recordId = await getNextId(VaccinationRecord, 'recordId');
  const record = new VaccinationRecord({ ...data, recordId });
  return record.save();
}

module.exports = {
  findAll,
  findByAppointmentId,
  countByChildAndVaccine,
  create,
};
