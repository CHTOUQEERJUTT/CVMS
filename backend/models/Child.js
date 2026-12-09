const mongoose = require('mongoose');

const childSchema = new mongoose.Schema(
  {
    childId: { type: Number, required: true, unique: true },
    guardianId: { type: Number, required: true },
    fullName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
    bloodGroup: { type: String, default: '', trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'children', versionKey: false }
);

module.exports = mongoose.model('Child', childSchema);
