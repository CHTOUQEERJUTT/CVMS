const TIME_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 01:00',
  '02:00 - 03:00',
  '03:00 - 04:00',
];

const STAFF_ROLES = {
  CENTRE_INCHARGE: 'CENTRE_INCHARGE',
  MEDICAL: 'MEDICAL',
  STOCKKEEPER: 'STOCKKEEPER',
};

const STAFF_ROLE_LIST = Object.values(STAFF_ROLES);

const ROLES = {
  ADMIN: 'ADMIN',
  GUARDIAN: 'GUARDIAN',
  ...STAFF_ROLES,
};

function isStaffRole(role) {
  return STAFF_ROLE_LIST.includes(role);
}

const MAX_DOSES_PER_CHILD = 3;
const MAX_BOOKINGS_PER_SLOT = 15;

module.exports = {
  TIME_SLOTS,
  STAFF_ROLES,
  STAFF_ROLE_LIST,
  ROLES,
  isStaffRole,
  MAX_DOSES_PER_CHILD,
  MAX_BOOKINGS_PER_SLOT,
};
