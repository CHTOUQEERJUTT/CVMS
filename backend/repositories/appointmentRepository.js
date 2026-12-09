const Appointment = require('../models/Appointment');
const { getNextId } = require('../utils/idHelper');

async function findAll() {
  return Appointment.find().sort({ appointmentId: -1 }).lean();
}

async function findById(appointmentId) {
  return Appointment.findOne({ appointmentId: Number(appointmentId) }).lean();
}

async function countActiveByChild(childId) {
  return Appointment.countDocuments({
    childId: Number(childId),
    status: { $ne: 'CANCELLED' },
  });
}

async function countActiveByCentreAndDate(centreId, appointmentDate) {
  return Appointment.countDocuments({
    centreId: Number(centreId),
    appointmentDate,
    status: { $ne: 'CANCELLED' },
  });
}

async function countActiveByCentreDateAndSlot(centreId, appointmentDate, timeSlot) {
  return Appointment.countDocuments({
    centreId: Number(centreId),
    appointmentDate,
    timeSlot,
    status: { $ne: 'CANCELLED' },
  });
}

async function create(data) {
  const appointmentId = await getNextId(Appointment, 'appointmentId');
  const appointment = new Appointment({ ...data, appointmentId });
  return appointment.save();
}

async function updateStatus(appointmentId, status) {
  return Appointment.findOneAndUpdate(
    { appointmentId: Number(appointmentId) },
    { $set: { status } },
    { new: true, runValidators: true }
  ).lean();
}

module.exports = {
  findAll,
  findById,
  countActiveByChild,
  countActiveByCentreAndDate,
  countActiveByCentreDateAndSlot,
  create,
  updateStatus,
};
