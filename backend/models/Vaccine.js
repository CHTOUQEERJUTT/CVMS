const mongoose = require('mongoose');

const vaccineSchema = new mongoose.Schema(
  {
    vaccineId: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    dosesRequired: { type: Number, default: 1, min: 1 },
    minAgeDays: { type: Number, default: 0, min: 0 },
    intervalDays: { type: Number, default: 0, min: 0 },
  },
  { collection: 'vaccines', versionKey: false }
);

module.exports = mongoose.model('Vaccine', vaccineSchema);
