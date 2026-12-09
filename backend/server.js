require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const guardianRoutes = require('./routes/guardianRoutes');
const childRoutes = require('./routes/childRoutes');
const centreRoutes = require('./routes/centreRoutes');
const staffRoutes = require('./routes/staffRoutes');
const vaccineRoutes = require('./routes/vaccineRoutes');
const stockRoutes = require('./routes/stockRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const vaccinationRecordRoutes = require('./routes/vaccinationRecordRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CVMS Part 2 API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/guardians', guardianRoutes);
app.use('/api/children', childRoutes);
app.use('/api/centres', centreRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/vaccines', vaccineRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/vaccination-records', vaccinationRecordRoutes);

// Centralized error handler so services can throw AppError and return clean JSON errors
app.use((err, req, res, next) => {
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      error: `Duplicate value for ${duplicateField}. Please use a unique value.`,
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
