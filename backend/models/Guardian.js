const mongoose = require('mongoose');

const guardianSchema = new mongoose.Schema(
  {
    guardianId: { type: Number, required: true, unique: true },
    fullName: { type: String, required: true, trim: true },
    cnic: { type: String, required: true, unique: true, trim: true },
    phoneNo: { type: String, required: true, trim: true },
    address: { type: String, default: '', trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'guardians', versionKey: false }
);

module.exports = mongoose.model('Guardian', guardianSchema);
