const appointmentService = require('../services/appointmentService');
const { TIME_SLOTS } = require('../utils/constants');

async function getAll(req, res, next) {
  try {
    const appointments = await appointmentService.listAppointments(req.user);
    res.json(appointments);
  } catch (err) {
    next(err);
  }
}

async function getAvailability(req, res, next) {
  try {
    const data = await appointmentService.getAvailability(req.query, req.user);
    res.json({ ...data, timeSlots: TIME_SLOTS });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const result = await appointmentService.createAppointment(req.body, req.user);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const result = await appointmentService.updateAppointmentStatus(
      req.params.appointmentId,
      req.body,
      req.user
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getAvailability, create, updateStatus };
