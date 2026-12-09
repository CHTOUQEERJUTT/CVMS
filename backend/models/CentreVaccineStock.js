const mongoose = require('mongoose');

const centreVaccineStockSchema = new mongoose.Schema(
  {
    stockId: { type: Number, required: true, unique: true },
    centreId: { type: Number, required: true },
    vaccineId: { type: Number, required: true },
    quantity: { type: Number, default: 0, min: 0 },
    expiryDate: { type: Date, required: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'centreVaccineStock', versionKey: false }
);

// Each centre should have a single stock row per vaccine
centreVaccineStockSchema.index({ centreId: 1, vaccineId: 1 }, { unique: true });

module.exports = mongoose.model('CentreVaccineStock', centreVaccineStockSchema);
