const guardianRepo = require('../repositories/guardianRepository');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');
const { hashPassword } = require('../utils/authHelper');

function sanitizeGuardian(guardian) {
  if (!guardian) return null;
  const plain = typeof guardian.toObject === 'function' ? guardian.toObject() : { ...guardian };
  delete plain.passwordHash;
  return plain;
}

async function listGuardians(user) {
  if (!user) {
    throw new AppError('Authentication required.', 401);
  }

  if (user.role === ROLES.GUARDIAN) {
    const own = await guardianRepo.findById(user.guardianId);
    return own ? [sanitizeGuardian(own)] : [];
  }

  if (user.role === ROLES.ADMIN) {
    const guardians = await guardianRepo.findAll();
    return guardians.map(sanitizeGuardian);
  }

  throw new AppError('Forbidden: you do not have permission to view guardians.', 403);
}

async function createGuardian(payload, user) {
  if (!user || user.role !== ROLES.ADMIN) {
    throw new AppError('Forbidden: only admins can create guardians.', 403);
  }

  const { fullName, cnic, phoneNo, address, email, password } = payload;

  if (!fullName || !cnic || !phoneNo || !email) {
    throw new AppError('fullName, cnic, phoneNo, and email are required.', 400);
  }

  const passwordHash = hashPassword(password || 'guardian123');

  const created = await guardianRepo.create({
    fullName,
    cnic,
    phoneNo,
    address: address || '',
    email: String(email).trim().toLowerCase(),
    passwordHash,
  });

  return sanitizeGuardian(created);
}

module.exports = { listGuardians, createGuardian };
