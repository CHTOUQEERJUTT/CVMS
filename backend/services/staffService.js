const staffRepo = require('../repositories/staffRepository');
const centreRepo = require('../repositories/centreRepository');
const AppError = require('../utils/AppError');
const { STAFF_ROLE_LIST } = require('../utils/constants');
const { hashPassword } = require('../utils/authHelper');

const DEFAULT_STAFF_TYPES = {
  CENTRE_INCHARGE: 'Centre In-Charge',
  MEDICAL: 'Medical Officer',
  STOCKKEEPER: 'Stock Keeper',
};

function sanitizeStaff(staff) {
  if (!staff) return null;
  const plain = typeof staff.toObject === 'function' ? staff.toObject() : { ...staff };
  delete plain.passwordHash;
  return plain;
}

async function listStaff(centreId) {
  const filter = centreId ? { centreId: Number(centreId) } : {};
  const staffList = await staffRepo.findAll(filter);
  return staffList.map(sanitizeStaff);
}

async function createStaff(payload) {
  const {
    centreId,
    fullName,
    cnic,
    phoneNo,
    address,
    role,
    staffType,
    salary,
    status,
    email,
    password,
  } = payload;

  const staffRole = role ? String(role).toUpperCase() : 'MEDICAL';
  if (!STAFF_ROLE_LIST.includes(staffRole)) {
    throw new AppError(
      `Invalid staff role. Allowed roles: ${STAFF_ROLE_LIST.join(', ')}`,
      400
    );
  }

  const resolvedStaffType = staffType || DEFAULT_STAFF_TYPES[staffRole];

  if (!centreId || !fullName || !cnic || !phoneNo || !resolvedStaffType || !email) {
    throw new AppError(
      'centreId, fullName, cnic, phoneNo, role, and email are required.',
      400
    );
  }

  const centre = await centreRepo.findById(centreId);
  if (!centre) {
    throw new AppError(`Centre #${centreId} not found.`, 404);
  }

  const passwordHash = hashPassword(password || 'staff123');

  const created = await staffRepo.create({
    centreId: Number(centreId),
    fullName,
    cnic,
    phoneNo,
    address: address || '',
    role: staffRole,
    staffType: resolvedStaffType,
    salary: salary ? Number(salary) : 0,
    status: status || 'ACTIVE',
    email: String(email).trim().toLowerCase(),
    passwordHash,
  });

  return sanitizeStaff(created);
}

module.exports = { listStaff, createStaff };
