const childRepo = require('../repositories/childRepository');
const guardianRepo = require('../repositories/guardianRepository');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');

const ALLOWED_GENDERS = ['Male', 'Female', 'Other'];

async function listChildren(guardianId, user) {
  if (!user) {
    throw new AppError('Authentication required.', 401);
  }

  let filter = {};
  if (user.role === ROLES.GUARDIAN) {
    if (guardianId && Number(guardianId) !== user.guardianId) {
      throw new AppError('Forbidden: guardians can only view their own children.', 403);
    }
    filter = { guardianId: user.guardianId };
  } else if (user.role === ROLES.ADMIN) {
    filter = guardianId ? { guardianId: Number(guardianId) } : {};
  } else {
    throw new AppError('Forbidden: you do not have permission to view children.', 403);
  }

  const [children, guardians] = await Promise.all([
    childRepo.findAll(filter),
    guardianRepo.findAll(),
  ]);

  const guardianMap = new Map(guardians.map((g) => [g.guardianId, g.fullName]));
  return children.map((child) => ({
    ...child,
    guardianName: guardianMap.get(child.guardianId) || 'Unknown',
  }));
}

async function createChild(payload, user) {
  if (!user || ![ROLES.ADMIN, ROLES.GUARDIAN].includes(user.role)) {
    throw new AppError('Forbidden: only guardians or admins can register children.', 403);
  }

  const { fullName, dateOfBirth, gender, bloodGroup } = payload;
  let effectiveGuardianId = payload.guardianId;

  if (user.role === ROLES.GUARDIAN) {
    if (
      effectiveGuardianId !== undefined &&
      effectiveGuardianId !== null &&
      effectiveGuardianId !== '' &&
      Number(effectiveGuardianId) !== user.guardianId
    ) {
      throw new AppError(
        'Forbidden: guardians can only register children under their own account.',
        403
      );
    }
    effectiveGuardianId = user.guardianId;
  }

  const trimmedName = fullName ? String(fullName).trim() : '';
  if (!effectiveGuardianId || !trimmedName || !dateOfBirth || !gender) {
    throw new AppError('guardianId, fullName, dateOfBirth, and gender are required.', 400);
  }

  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) {
    throw new AppError('dateOfBirth must be a valid date.', 400);
  }
  if (dob > new Date()) {
    throw new AppError('dateOfBirth cannot be in the future.', 400);
  }

  if (!ALLOWED_GENDERS.includes(gender)) {
    throw new AppError(`gender must be one of: ${ALLOWED_GENDERS.join(', ')}.`, 400);
  }

  const guardian = await guardianRepo.findById(effectiveGuardianId);
  if (!guardian) {
    throw new AppError(`Guardian #${effectiveGuardianId} not found.`, 404);
  }

  const created = await childRepo.create({
    guardianId: Number(effectiveGuardianId),
    fullName: trimmedName,
    dateOfBirth: dob,
    gender,
    bloodGroup: bloodGroup ? String(bloodGroup).trim() : '',
  });

  const plain = typeof created.toObject === 'function' ? created.toObject() : { ...created };
  return {
    ...plain,
    guardianName: guardian.fullName,
  };
}

module.exports = { listChildren, createChild };
