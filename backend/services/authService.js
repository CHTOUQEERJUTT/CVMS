const adminRepo = require('../repositories/adminRepository');
const staffRepo = require('../repositories/staffRepository');
const guardianRepo = require('../repositories/guardianRepository');
const centreRepo = require('../repositories/centreRepository');
const AppError = require('../utils/AppError');
const { ROLES, STAFF_ROLE_LIST, isStaffRole } = require('../utils/constants');
const { verifyPassword, signToken } = require('../utils/authHelper');

function formatAdminUser(admin) {
  return {
    role: ROLES.ADMIN,
    adminId: admin.adminId,
    fullName: admin.fullName,
    email: admin.email,
  };
}

async function formatStaffUser(staff) {
  const centre = await centreRepo.findById(staff.centreId);
  return {
    role: staff.role,
    staffId: staff.staffId,
    centreId: staff.centreId,
    centreName: centre ? centre.name : `Centre #${staff.centreId}`,
    fullName: staff.fullName,
    email: staff.email,
    staffType: staff.staffType,
    status: staff.status,
  };
}

function formatGuardianUser(guardian) {
  return {
    role: ROLES.GUARDIAN,
    guardianId: guardian.guardianId,
    fullName: guardian.fullName,
    email: guardian.email,
    cnic: guardian.cnic,
    phoneNo: guardian.phoneNo,
    address: guardian.address,
  };
}

async function resolveAccountByEmail(email, requestedRole) {
  const roleFilter = requestedRole ? String(requestedRole).toUpperCase() : null;
  const allowedFilterValues = [...Object.values(ROLES), 'STAFF'];
  if (roleFilter && !allowedFilterValues.includes(roleFilter)) {
    throw new AppError(
      `Invalid role selected. Allowed values: ${Object.values(ROLES).join(', ')}`,
      400
    );
  }

  if (!roleFilter || roleFilter === ROLES.ADMIN) {
    const admin = await adminRepo.findByEmail(email);
    if (admin) return { kind: 'ADMIN', record: admin };
  }

  if (!roleFilter || roleFilter === 'STAFF' || STAFF_ROLE_LIST.includes(roleFilter)) {
    const staff = await staffRepo.findByEmail(email);
    if (staff && (!roleFilter || roleFilter === 'STAFF' || staff.role === roleFilter)) {
      return { kind: 'STAFF', record: staff };
    }
  }

  if (!roleFilter || roleFilter === ROLES.GUARDIAN) {
    const guardian = await guardianRepo.findByEmail(email);
    if (guardian) return { kind: 'GUARDIAN', record: guardian };
  }

  return null;
}

async function login({ email, password, role }) {
  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const found = await resolveAccountByEmail(email, role);
  if (!found || !verifyPassword(password, found.record.passwordHash)) {
    throw new AppError('Invalid email or password.', 401);
  }

  let user;
  let tokenPayload;

  if (found.kind === 'ADMIN') {
    user = formatAdminUser(found.record);
    tokenPayload = { role: ROLES.ADMIN, adminId: found.record.adminId };
  } else if (found.kind === 'STAFF') {
    if (found.record.status !== 'ACTIVE') {
      throw new AppError('Your staff account is INACTIVE. Please contact an administrator.', 403);
    }
    user = await formatStaffUser(found.record);
    tokenPayload = {
      role: found.record.role,
      staffId: found.record.staffId,
      centreId: found.record.centreId,
    };
  } else {
    user = formatGuardianUser(found.record);
    tokenPayload = { role: ROLES.GUARDIAN, guardianId: found.record.guardianId };
  }

  const token = signToken(tokenPayload);
  return { token, user };
}

async function resolveUserFromTokenPayload(payload) {
  if (!payload || !payload.role) return null;

  if (payload.role === ROLES.ADMIN && payload.adminId) {
    const admin = await adminRepo.findById(payload.adminId);
    return admin ? formatAdminUser(admin) : null;
  }

  if (isStaffRole(payload.role) && payload.staffId) {
    const staff = await staffRepo.findById(payload.staffId);
    if (!staff || staff.status !== 'ACTIVE' || staff.role !== payload.role) return null;
    return formatStaffUser(staff);
  }

  if (payload.role === ROLES.GUARDIAN && payload.guardianId) {
    const guardian = await guardianRepo.findById(payload.guardianId);
    return guardian ? formatGuardianUser(guardian) : null;
  }

  return null;
}

module.exports = {
  login,
  resolveUserFromTokenPayload,
};
