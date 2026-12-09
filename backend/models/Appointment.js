const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentId: { type: Number, required: true, unique: true },
    childId: { type: Number, required: true },
    centreId: { type: Number, required: true },
    vaccineId: { type: Number, required: true },
    // Stored as YYYY-MM-DD string so daily capacity and slot counts are immune to timezone shifts
    appointmentDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    timeSlot: { type: String, required: true, trim: true },
    status: {
      type: String,
      default: 'PENDING',
      enum: ['PENDING', 'COMPLETED', 'CANCELLED'],
    },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'appointments', versionKey: false }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
