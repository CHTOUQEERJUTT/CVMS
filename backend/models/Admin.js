const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    adminId: { type: Number, required: true, unique: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'admins', versionKey: false }
);

module.exports = mongoose.model('Admin', adminSchema);
