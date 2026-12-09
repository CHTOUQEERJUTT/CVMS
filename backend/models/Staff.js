const mongoose = require('mongoose');
const { STAFF_ROLE_LIST } = require('../utils/constants');

const staffSchema = new mongoose.Schema(
  {
    staffId: { type: Number, required: true, unique: true },
    centreId: { type: Number, required: true },
    fullName: { type: String, required: true, trim: true },
    cnic: { type: String, required: true, unique: true, trim: true },
    phoneNo: { type: String, required: true, trim: true },
    address: { type: String, default: '', trim: true },
    role: {
      type: String,
      required: true,
      enum: STAFF_ROLE_LIST,
      default: 'MEDICAL',
    },
    staffType: { type: String, required: true, trim: true },
    salary: { type: Number, default: 0, min: 0 },
    dateJoined: { type: Date, default: Date.now },
    status: { type: String, default: 'ACTIVE', enum: ['ACTIVE', 'INACTIVE'] },
    email: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { collection: 'staff', versionKey: false }
);

module.exports = mongoose.model('Staff', staffSchema);
