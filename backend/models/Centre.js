const mongoose = require('mongoose');

const centreSchema = new mongoose.Schema(
  {
    centreId: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    branchCode: { type: String, required: true, unique: true, trim: true },
    address: { type: String, required: true, trim: true },
    status: { type: String, default: 'ACTIVE', enum: ['ACTIVE', 'INACTIVE'] },
    dailyCapacity: { type: Number, default: 50, min: 1 },
    inchargeStaffId: { type: Number, default: null },
  },
  { collection: 'centres', versionKey: false }
);

module.exports = mongoose.model('Centre', centreSchema);
