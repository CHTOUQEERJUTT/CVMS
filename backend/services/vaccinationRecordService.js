const recordRepo = require('../repositories/vaccinationRecordRepository');
const appointmentRepo = require('../repositories/appointmentRepository');
const childRepo = require('../repositories/childRepository');
const vaccineRepo = require('../repositories/vaccineRepository');
const staffRepo = require('../repositories/staffRepository');
const AppError = require('../utils/AppError');
const { ROLES, isStaffRole } = require('../utils/constants');

async function listVaccinationRecords(user) {
  if (
    !user ||
    ![ROLES.ADMIN, ROLES.GUARDIAN, ROLES.CENTRE_INCHARGE, ROLES.MEDICAL].includes(user.role)
  ) {
    throw new AppError('Forbidden: you do not have permission to view vaccination records.', 403);
  }

  const [records, appointments, children, vaccines, staffList] = await Promise.all([
    recordRepo.findAll(),
    appointmentRepo.findAll(),
    childRepo.findAll(),
    vaccineRepo.findAll(),
    staffRepo.findAll(),
  ]);

  const childMap = new Map(children.map((c) => [c.childId, c]));
  const apptMap = new Map(appointments.map((a) => [a.appointmentId, a]));
  const vaccineMap = new Map(vaccines.map((v) => [v.vaccineId, `${v.name} (${v.code})`]));
  const staffMap = new Map(staffList.map((s) => [s.staffId, s.fullName]));

  let scopedRecords = records;
  if (user.role === ROLES.GUARDIAN) {
    scopedRecords = records.filter((rec) => {
      const child = childMap.get(rec.childId);
      return child && child.guardianId === user.guardianId;
    });
  } else if (isStaffRole(user.role)) {
    scopedRecords = records.filter((rec) => {
      const appt = apptMap.get(rec.appointmentId);
      return appt && appt.centreId === user.centreId;
    });
  }

  return scopedRecords.map((rec) => {
    const child = childMap.get(rec.childId);
    return {
      ...rec,
      childName: child ? child.fullName : `Child #${rec.childId}`,
      vaccineName: vaccineMap.get(rec.vaccineId) || `Vaccine #${rec.vaccineId}`,
      staffName: staffMap.get(rec.administeredByStaffId) || `Staff #${rec.administeredByStaffId}`,
    };
  });
}

module.exports = { listVaccinationRecords };
