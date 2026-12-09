const appointmentRepo = require('../repositories/appointmentRepository');
const childRepo = require('../repositories/childRepository');
const guardianRepo = require('../repositories/guardianRepository');
const centreRepo = require('../repositories/centreRepository');
const vaccineRepo = require('../repositories/vaccineRepository');
const stockRepo = require('../repositories/stockRepository');
const staffRepo = require('../repositories/staffRepository');
const recordRepo = require('../repositories/vaccinationRecordRepository');
const AppError = require('../utils/AppError');
const {
  TIME_SLOTS,
  ROLES,
  isStaffRole,
  MAX_DOSES_PER_CHILD,
  MAX_BOOKINGS_PER_SLOT,
} = require('../utils/constants');
const { normalizeAppointmentDate } = require('../utils/dateHelper');

async function listAppointments(user) {
  if (!user) {
    throw new AppError('Authentication required.', 401);
  }

  const [appointments, children, guardians, centres, vaccines] = await Promise.all([
    appointmentRepo.findAll(),
    childRepo.findAll(),
    guardianRepo.findAll(),
    centreRepo.findAll(),
    vaccineRepo.findAll(),
  ]);

  const childMap = new Map(children.map((c) => [c.childId, c]));
  const guardianMap = new Map(guardians.map((g) => [g.guardianId, g.fullName]));
  const centreMap = new Map(centres.map((c) => [c.centreId, c.name]));
  const vaccineMap = new Map(vaccines.map((v) => [v.vaccineId, `${v.name} (${v.code})`]));

  let scopedAppointments = appointments;
  if (user.role === ROLES.GUARDIAN) {
    scopedAppointments = appointments.filter((appt) => {
      const child = childMap.get(appt.childId);
      return child && child.guardianId === user.guardianId;
    });
  } else if (isStaffRole(user.role)) {
    scopedAppointments = appointments.filter((appt) => appt.centreId === user.centreId);
  }

  return scopedAppointments.map((appt) => {
    const child = childMap.get(appt.childId);
    return {
      ...appt,
      childName: child ? child.fullName : `Child #${appt.childId}`,
      guardianId: child ? child.guardianId : null,
      guardianName: child ? guardianMap.get(child.guardianId) || 'Unknown' : 'Unknown',
      centreName: centreMap.get(appt.centreId) || `Centre #${appt.centreId}`,
      vaccineName: vaccineMap.get(appt.vaccineId) || `Vaccine #${appt.vaccineId}`,
    };
  });
}

async function getAvailability(
  { childId, centreId, vaccineId, appointmentDate, timeSlot },
  user
) {
  if (!user) {
    throw new AppError('Authentication required.', 401);
  }

  const normalizedDate = appointmentDate ? normalizeAppointmentDate(appointmentDate) : null;

  const result = {
    maxDosesPerChild: MAX_DOSES_PER_CHILD,
    maxBookingsPerSlot: MAX_BOOKINGS_PER_SLOT,
    remainingDoses: null,
    activeChildDoses: null,
    dailyCapacity: null,
    remainingDailyCapacity: null,
    remainingSlotCapacity: null,
    stockQuantity: null,
  };

  if (childId) {
    const child = await childRepo.findById(childId);
    if (!child) {
      throw new AppError(`Child #${childId} not found.`, 404);
    }
    if (user.role === ROLES.GUARDIAN && child.guardianId !== user.guardianId) {
      throw new AppError(
        'Forbidden: you can only check dose availability for your own children.',
        403
      );
    }
    const activeDoses = await appointmentRepo.countActiveByChild(childId);
    result.activeChildDoses = activeDoses;
    result.remainingDoses = Math.max(0, MAX_DOSES_PER_CHILD - activeDoses);
  }

  if (centreId) {
    const centre = await centreRepo.findById(centreId);
    if (centre) {
      result.dailyCapacity = centre.dailyCapacity;
      if (normalizedDate) {
        const dailyCount = await appointmentRepo.countActiveByCentreAndDate(
          centreId,
          normalizedDate
        );
        result.remainingDailyCapacity = Math.max(0, centre.dailyCapacity - dailyCount);

        if (timeSlot) {
          const slotCount = await appointmentRepo.countActiveByCentreDateAndSlot(
            centreId,
            normalizedDate,
            timeSlot
          );
          result.remainingSlotCapacity = Math.max(0, MAX_BOOKINGS_PER_SLOT - slotCount);
        }
      }
    }
  }

  if (centreId && vaccineId) {
    const stock = await stockRepo.findByCentreAndVaccine(centreId, vaccineId);
    result.stockQuantity = stock ? stock.quantity : 0;
  }

  return result;
}

async function createAppointment(payload, user) {
  // Rule 1: Require logged-in user and enforce Guardian ownership
  if (!user) {
    throw new AppError('Authentication required to book an appointment.', 401);
  }

  if (![ROLES.ADMIN, ROLES.GUARDIAN].includes(user.role)) {
    throw new AppError(
      'Forbidden: only guardians or admins can book new appointments.',
      403
    );
  }

  const { childId, centreId, vaccineId, appointmentDate, timeSlot } = payload;
  let effectiveGuardianId = payload.guardianId;

  if (user.role === ROLES.GUARDIAN) {
    if (
      effectiveGuardianId !== undefined &&
      effectiveGuardianId !== null &&
      effectiveGuardianId !== '' &&
      Number(effectiveGuardianId) !== user.guardianId
    ) {
      throw new AppError(
        `Forbidden: logged-in Guardian #${user.guardianId} cannot book appointments under Guardian #${effectiveGuardianId}.`,
        403
      );
    }
    effectiveGuardianId = user.guardianId;
  }

  if (
    !effectiveGuardianId ||
    !childId ||
    !centreId ||
    !vaccineId ||
    !appointmentDate ||
    !timeSlot
  ) {
    throw new AppError(
      'guardianId, childId, centreId, vaccineId, appointmentDate, and timeSlot are required.',
      400
    );
  }

  const normalizedDate = normalizeAppointmentDate(appointmentDate);
  if (!normalizedDate) {
    throw new AppError('appointmentDate must be a valid date in YYYY-MM-DD format.', 400);
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    throw new AppError(`Invalid timeSlot. Allowed slots: ${TIME_SLOTS.join(', ')}`, 400);
  }

  // Verify guardian, child ownership, centre, and vaccine
  const [guardian, child, centre, vaccine] = await Promise.all([
    guardianRepo.findById(effectiveGuardianId),
    childRepo.findById(childId),
    centreRepo.findById(centreId),
    vaccineRepo.findById(vaccineId),
  ]);

  if (!guardian) {
    throw new AppError(`Guardian #${effectiveGuardianId} not found.`, 404);
  }
  if (!child) {
    throw new AppError(`Child #${childId} not found.`, 404);
  }
  if (child.guardianId !== Number(effectiveGuardianId)) {
    const statusCode = user.role === ROLES.GUARDIAN ? 403 : 400;
    throw new AppError(
      `Guardian ownership check failed: ${child.fullName} belongs to Guardian #${child.guardianId}, not Guardian #${effectiveGuardianId}.`,
      statusCode
    );
  }
  if (!centre) {
    throw new AppError(`Centre #${centreId} not found.`, 404);
  }
  if (centre.status !== 'ACTIVE') {
    throw new AppError(`Centre "${centre.name}" is not ACTIVE.`, 400);
  }
  if (!vaccine) {
    throw new AppError(`Vaccine #${vaccineId} not found.`, 404);
  }

  // Rule 3: 3-Dose Limit (count existing non-CANCELLED appointments for the child)
  const activeChildAppointments = await appointmentRepo.countActiveByChild(childId);
  const remainingDoses = Math.max(0, MAX_DOSES_PER_CHILD - activeChildAppointments);
  if (activeChildAppointments >= MAX_DOSES_PER_CHILD) {
    throw new AppError(
      `3-dose limit reached for ${child.fullName}. Remaining doses: ${remainingDoses} of ${MAX_DOSES_PER_CHILD}.`,
      400
    );
  }

  // Rule 4: Daily Centre Capacity (normalized to calendar day)
  const dailyBooked = await appointmentRepo.countActiveByCentreAndDate(centreId, normalizedDate);
  const remainingDailyCapacity = Math.max(0, centre.dailyCapacity - dailyBooked);
  if (dailyBooked >= centre.dailyCapacity) {
    throw new AppError(
      `Daily centre capacity reached for ${centre.name} on ${normalizedDate}. Remaining daily capacity: ${remainingDailyCapacity} of ${centre.dailyCapacity}.`,
      400
    );
  }

  // Rule 5: Time-Slot Limit (max 15 non-CANCELLED bookings per slot per centre & date)
  const slotBooked = await appointmentRepo.countActiveByCentreDateAndSlot(
    centreId,
    normalizedDate,
    timeSlot
  );
  if (slotBooked >= MAX_BOOKINGS_PER_SLOT) {
    throw new AppError(
      `Time slot ${timeSlot} at ${centre.name} on ${normalizedDate} is full (${MAX_BOOKINGS_PER_SLOT}/${MAX_BOOKINGS_PER_SLOT}).`,
      400
    );
  }

  // Rule 6: Check stock and atomically decrement by 1 (never below 0)
  const currentStock = await stockRepo.findByCentreAndVaccine(centreId, vaccineId);
  if (!currentStock || currentStock.quantity <= 0) {
    throw new AppError(
      `Out of stock: ${vaccine.name} at ${centre.name} has 0 doses available.`,
      400
    );
  }

  const decrementedStock = await stockRepo.decrementIfAvailable(centreId, vaccineId);
  if (!decrementedStock) {
    throw new AppError(
      `Out of stock: ${vaccine.name} at ${centre.name} has 0 doses available.`,
      400
    );
  }

  // Rule 2: Always force status to 'PENDING' on creation
  try {
    const appointment = await appointmentRepo.create({
      childId: Number(childId),
      centreId: Number(centreId),
      vaccineId: Number(vaccineId),
      appointmentDate: normalizedDate,
      timeSlot,
      status: 'PENDING',
    });

    return {
      appointment,
      summary: {
        remainingDoses: MAX_DOSES_PER_CHILD - (activeChildAppointments + 1),
        remainingDailyCapacity: centre.dailyCapacity - (dailyBooked + 1),
        remainingSlotCapacity: MAX_BOOKINGS_PER_SLOT - (slotBooked + 1),
        remainingStock: decrementedStock.quantity,
      },
    };
  } catch (err) {
    // Roll back stock decrement if saving the appointment fails
    await stockRepo.incrementStock(centreId, vaccineId);
    throw err;
  }
}

async function updateAppointmentStatus(appointmentId, payload, user) {
  if (!user || ![ROLES.ADMIN, ROLES.CENTRE_INCHARGE, ROLES.MEDICAL].includes(user.role)) {
    throw new AppError(
      'Forbidden: only ADMIN, CENTRE_INCHARGE, or MEDICAL staff can update appointment status.',
      403
    );
  }

  const { status, administeredByStaffId, remarks } = payload;

  if (!['COMPLETED', 'CANCELLED'].includes(status)) {
    throw new AppError("status must be either 'COMPLETED' or 'CANCELLED'.", 400);
  }

  if (status === 'CANCELLED' && ![ROLES.ADMIN, ROLES.CENTRE_INCHARGE].includes(user.role)) {
    throw new AppError(
      'Forbidden: only CENTRE_INCHARGE or ADMIN can cancel appointments.',
      403
    );
  }

  if (status === 'COMPLETED' && ![ROLES.ADMIN, ROLES.MEDICAL].includes(user.role)) {
    throw new AppError(
      'Forbidden: only MEDICAL staff or ADMIN can mark appointments as COMPLETED.',
      403
    );
  }

  const appointment = await appointmentRepo.findById(appointmentId);
  if (!appointment) {
    throw new AppError(`Appointment #${appointmentId} not found.`, 404);
  }

  if (isStaffRole(user.role) && appointment.centreId !== user.centreId) {
    throw new AppError(
      'Forbidden: staff can only manage appointments at their assigned centre.',
      403
    );
  }

  if (appointment.status !== 'PENDING') {
    throw new AppError(
      `Appointment #${appointmentId} is already ${appointment.status} and cannot be changed.`,
      400
    );
  }

  if (status === 'CANCELLED') {
    const updated = await appointmentRepo.updateStatus(appointmentId, 'CANCELLED');
    // Restore the reserved vaccine dose back to centre stock
    await stockRepo.incrementStock(appointment.centreId, appointment.vaccineId);
    return { appointment: updated, vaccinationRecord: null };
  }

  // Status -> COMPLETED: enforce dose/stock sanity, resolve MEDICAL/staff member, and create vaccinationRecord
  const activeDoses = await appointmentRepo.countActiveByChild(appointment.childId);
  if (activeDoses > MAX_DOSES_PER_CHILD) {
    throw new AppError(
      `3-dose limit exceeded for Child #${appointment.childId}. Cannot complete vaccination.`,
      400
    );
  }

  const stock = await stockRepo.findByCentreAndVaccine(
    appointment.centreId,
    appointment.vaccineId
  );
  if (!stock) {
    throw new AppError(
      `Stock record missing for Centre #${appointment.centreId} and Vaccine #${appointment.vaccineId}.`,
      400
    );
  }

  let staffIdToUse = administeredByStaffId
    ? Number(administeredByStaffId)
    : user.role === ROLES.MEDICAL
      ? user.staffId
      : null;

  if (staffIdToUse) {
    const staff = await staffRepo.findById(staffIdToUse);
    if (!staff) {
      throw new AppError(`Staff #${staffIdToUse} not found.`, 404);
    }
    if (isStaffRole(user.role) && staff.centreId !== user.centreId) {
      throw new AppError(
        'Forbidden: staff cannot record vaccination under staff from another centre.',
        403
      );
    }
  } else {
    const centreStaff = await staffRepo.findAll({
      centreId: appointment.centreId,
      role: ROLES.MEDICAL,
      status: 'ACTIVE',
    });
    if (centreStaff.length > 0) {
      staffIdToUse = centreStaff[0].staffId;
    } else {
      const centre = await centreRepo.findById(appointment.centreId);
      if (centre && centre.inchargeStaffId) {
        staffIdToUse = centre.inchargeStaffId;
      } else {
        const fallbackStaff = await staffRepo.findFirstByCentre(appointment.centreId);
        if (fallbackStaff) {
          staffIdToUse = fallbackStaff.staffId;
        }
      }
    }
  }

  if (!staffIdToUse) {
    throw new AppError(
      `No active staff found for Centre #${appointment.centreId} to record vaccination.`,
      400
    );
  }

  const existingRecord = await recordRepo.findByAppointmentId(appointmentId);
  if (existingRecord) {
    throw new AppError(
      `Vaccination record already exists for Appointment #${appointmentId}.`,
      409
    );
  }

  const previousDoses = await recordRepo.countByChildAndVaccine(
    appointment.childId,
    appointment.vaccineId
  );

  const updated = await appointmentRepo.updateStatus(appointmentId, 'COMPLETED');
  const vaccinationRecord = await recordRepo.create({
    appointmentId: appointment.appointmentId,
    childId: appointment.childId,
    vaccineId: appointment.vaccineId,
    administeredByStaffId: staffIdToUse,
    doseNumber: previousDoses + 1,
    administeredAt: new Date(),
    remarks: remarks || 'Vaccinated at centre',
  });

  return { appointment: updated, vaccinationRecord };
}

module.exports = {
  listAppointments,
  getAvailability,
  createAppointment,
  updateAppointmentStatus,
};
