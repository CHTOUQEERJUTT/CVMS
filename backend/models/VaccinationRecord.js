const mongoose = require('mongoose');

const vaccinationRecordSchema = new mongoose.Schema(
  {
    recordId: { type: Number, required: true, unique: true },
    appointmentId: { type: Number, required: true, unique: true },
    childId: { type: Number, required: true },
    vaccineId: { type: Number, required: true },
    administeredByStaffId: { type: Number, required: true },
    doseNumber: { type: Number, default: 1, min: 1 },
    administeredAt: { type: Date, default: Date.now },
    remarks: { type: String, default: '', trim: true },
  },
  { collection: 'vaccinationRecords', versionKey: false }
);

module.exports = mongoose.model('VaccinationRecord', vaccinationRecordSchema);
