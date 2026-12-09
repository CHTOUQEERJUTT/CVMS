require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const Admin = require('./models/Admin');
const Guardian = require('./models/Guardian');
const Child = require('./models/Child');
const Centre = require('./models/Centre');
const Staff = require('./models/Staff');
const Vaccine = require('./models/Vaccine');
const CentreVaccineStock = require('./models/CentreVaccineStock');
const Appointment = require('./models/Appointment');
const VaccinationRecord = require('./models/VaccinationRecord');
const { hashPassword } = require('./utils/authHelper');

async function seedDatabase() {
  await connectDB();

  console.log('Clearing existing collections...');
  await Promise.all([
    Admin.deleteMany({}),
    Guardian.deleteMany({}),
    Child.deleteMany({}),
    Centre.deleteMany({}),
    Staff.deleteMany({}),
    Vaccine.deleteMany({}),
    CentreVaccineStock.deleteMany({}),
    Appointment.deleteMany({}),
    VaccinationRecord.deleteMany({}),
  ]);

  const today = new Date().toISOString().slice(0, 10);

  await Admin.insertMany([
    {
      adminId: 1,
      fullName: 'System Admin',
      email: 'admin@cvms.local',
      passwordHash: hashPassword('admin123'),
    },
  ]);

  await Guardian.insertMany([
    {
      guardianId: 1,
      fullName: 'Ahmed Khan',
      cnic: '35201-1111111-1',
      phoneNo: '0300-1111111',
      address: 'House 12, Gulberg III, Lahore',
      email: 'ahmed.khan@example.com',
      passwordHash: hashPassword('guardian123'),
    },
    {
      guardianId: 2,
      fullName: 'Sara Ali',
      cnic: '35201-2222222-2',
      phoneNo: '0300-2222222',
      address: 'Street 5, Model Town, Lahore',
      email: 'sara.ali@example.com',
      passwordHash: hashPassword('guardian123'),
    },
    {
      guardianId: 3,
      fullName: 'Usman Tariq',
      cnic: '35201-5555555-5',
      phoneNo: '0300-5555555',
      address: 'Block D, Johar Town, Lahore',
      email: 'usman.tariq@example.com',
      passwordHash: hashPassword('guardian123'),
    },
  ]);

  await Child.insertMany([
    {
      childId: 1,
      guardianId: 1,
      fullName: 'Hamza Ahmed',
      dateOfBirth: new Date('2024-03-15'),
      gender: 'Male',
      bloodGroup: 'O+',
    },
    {
      childId: 2,
      guardianId: 1,
      fullName: 'Ayesha Ahmed',
      dateOfBirth: new Date('2025-01-10'),
      gender: 'Female',
      bloodGroup: 'A+',
    },
    {
      childId: 3,
      guardianId: 2,
      fullName: 'Zainab Sara',
      dateOfBirth: new Date('2024-08-22'),
      gender: 'Female',
      bloodGroup: 'B+',
    },
    {
      childId: 4,
      guardianId: 2,
      fullName: 'Bilal Sara',
      dateOfBirth: new Date('2025-02-05'),
      gender: 'Male',
      bloodGroup: 'O+',
    },
    {
      childId: 5,
      guardianId: 3,
      fullName: 'Hira Usman',
      dateOfBirth: new Date('2024-04-01'),
      gender: 'Female',
      bloodGroup: 'A+',
    },
    {
      childId: 6,
      guardianId: 3,
      fullName: 'Saad Usman',
      dateOfBirth: new Date('2024-06-12'),
      gender: 'Male',
      bloodGroup: 'B+',
    },
    {
      childId: 7,
      guardianId: 3,
      fullName: 'Mariam Usman',
      dateOfBirth: new Date('2024-09-18'),
      gender: 'Female',
      bloodGroup: 'AB+',
    },
    {
      childId: 8,
      guardianId: 3,
      fullName: 'Omar Usman',
      dateOfBirth: new Date('2024-11-25'),
      gender: 'Male',
      bloodGroup: 'O-',
    },
    {
      childId: 9,
      guardianId: 3,
      fullName: 'Amina Usman',
      dateOfBirth: new Date('2025-01-20'),
      gender: 'Female',
      bloodGroup: 'A-',
    },
    {
      childId: 10,
      guardianId: 3,
      fullName: 'Daniyal Usman',
      dateOfBirth: new Date('2025-03-02'),
      gender: 'Male',
      bloodGroup: 'B-',
    },
  ]);

  await Centre.insertMany([
    {
      centreId: 1,
      name: 'Lahore Main Vaccination Centre',
      branchCode: 'LHR-01',
      address: 'Mall Road, Lahore',
      status: 'ACTIVE',
      dailyCapacity: 50,
      inchargeStaffId: 1,
    },
    {
      centreId: 2,
      name: 'Model Town Clinic',
      branchCode: 'LHR-02',
      address: 'Block C, Model Town, Lahore',
      status: 'ACTIVE',
      dailyCapacity: 5,
      inchargeStaffId: 2,
    },
  ]);

  await Staff.insertMany([
    {
      staffId: 1,
      centreId: 1,
      fullName: 'Tariq Mahmood',
      cnic: '35201-6666666-1',
      phoneNo: '0321-6666661',
      address: 'Gulberg II, Lahore',
      role: 'CENTRE_INCHARGE',
      staffType: 'Centre In-Charge',
      salary: 140000,
      status: 'ACTIVE',
      email: 'incharge.lhr1@cvms.local',
      passwordHash: hashPassword('staff123'),
    },
    {
      staffId: 2,
      centreId: 2,
      fullName: 'Hina Khalid',
      cnic: '35201-6666666-2',
      phoneNo: '0321-6666662',
      address: 'Model Town, Lahore',
      role: 'CENTRE_INCHARGE',
      staffType: 'Centre In-Charge',
      salary: 135000,
      status: 'ACTIVE',
      email: 'incharge.lhr2@cvms.local',
      passwordHash: hashPassword('staff123'),
    },
    {
      staffId: 3,
      centreId: 1,
      fullName: 'Dr. Bilal Tariq',
      cnic: '35201-3333333-3',
      phoneNo: '0321-3333333',
      address: 'Johar Town, Lahore',
      role: 'MEDICAL',
      staffType: 'Medical Officer',
      salary: 120000,
      status: 'ACTIVE',
      email: 'bilal.tariq@cvms.local',
      passwordHash: hashPassword('staff123'),
    },
    {
      staffId: 4,
      centreId: 2,
      fullName: 'Nurse Fatima Noor',
      cnic: '35201-4444444-4',
      phoneNo: '0321-4444444',
      address: 'Model Town, Lahore',
      role: 'MEDICAL',
      staffType: 'Vaccinator',
      salary: 75000,
      status: 'ACTIVE',
      email: 'fatima.noor@cvms.local',
      passwordHash: hashPassword('staff123'),
    },
    {
      staffId: 5,
      centreId: 1,
      fullName: 'Kamran Raza',
      cnic: '35201-7777777-1',
      phoneNo: '0321-7777771',
      address: 'Iqbal Town, Lahore',
      role: 'STOCKKEEPER',
      staffType: 'Stock Keeper',
      salary: 65000,
      status: 'ACTIVE',
      email: 'stock.lhr1@cvms.local',
      passwordHash: hashPassword('staff123'),
    },
    {
      staffId: 6,
      centreId: 2,
      fullName: 'Sadia Iqbal',
      cnic: '35201-7777777-2',
      phoneNo: '0321-7777772',
      address: 'Faisal Town, Lahore',
      role: 'STOCKKEEPER',
      staffType: 'Stock Keeper',
      salary: 65000,
      status: 'ACTIVE',
      email: 'stock.lhr2@cvms.local',
      passwordHash: hashPassword('staff123'),
    },
  ]);

  await Vaccine.insertMany([
    {
      vaccineId: 1,
      name: 'BCG',
      code: 'VAC-BCG',
      dosesRequired: 1,
      minAgeDays: 0,
      intervalDays: 0,
    },
    {
      vaccineId: 2,
      name: 'Oral Polio Vaccine (OPV)',
      code: 'VAC-OPV',
      dosesRequired: 3,
      minAgeDays: 0,
      intervalDays: 28,
    },
    {
      vaccineId: 3,
      name: 'Measles, Mumps, Rubella (MMR)',
      code: 'VAC-MMR',
      dosesRequired: 2,
      minAgeDays: 270,
      intervalDays: 90,
    },
  ]);

  await CentreVaccineStock.insertMany([
    {
      stockId: 1,
      centreId: 1,
      vaccineId: 1,
      quantity: 20,
      expiryDate: new Date('2027-12-31'),
    },
    {
      stockId: 2,
      centreId: 1,
      vaccineId: 2,
      quantity: 10,
      expiryDate: new Date('2027-10-15'),
    },
    {
      stockId: 3,
      centreId: 1,
      vaccineId: 3,
      quantity: 0, // Out of stock at Centre 1 for immediate guardrail testing
      expiryDate: new Date('2027-06-30'),
    },
    {
      stockId: 4,
      centreId: 2,
      vaccineId: 1,
      quantity: 15,
      expiryDate: new Date('2027-12-31'),
    },
    {
      stockId: 5,
      centreId: 2,
      vaccineId: 2,
      quantity: 5,
      expiryDate: new Date('2027-11-20'),
    },
    {
      stockId: 6,
      centreId: 2,
      vaccineId: 3,
      quantity: 8,
      expiryDate: new Date('2027-11-20'),
    },
  ]);

  const appointments = [
    // Child #1 (Hamza Ahmed, Guardian #1) already has 3 active appointments -> tests 3-dose limit
    {
      appointmentId: 1,
      childId: 1,
      centreId: 1,
      vaccineId: 1,
      appointmentDate: today,
      timeSlot: '09:00 - 10:00',
      status: 'COMPLETED',
    },
    {
      appointmentId: 2,
      childId: 1,
      centreId: 1,
      vaccineId: 2,
      appointmentDate: today,
      timeSlot: '10:00 - 11:00',
      status: 'PENDING',
    },
    {
      appointmentId: 3,
      childId: 1,
      centreId: 1,
      vaccineId: 2,
      appointmentDate: today,
      timeSlot: '12:00 - 01:00',
      status: 'PENDING',
    },
    // Child #3 (Zainab Sara, Guardian #2) has 1 PENDING appointment at Centre 2
    {
      appointmentId: 4,
      childId: 3,
      centreId: 2,
      vaccineId: 1,
      appointmentDate: today,
      timeSlot: '09:00 - 10:00',
      status: 'PENDING',
    },
  ];

  // Fill Centre 1 slot '11:00 - 12:00' on today to 14 / 15 (near slot limit)
  const slotFillChildIds = [5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9];
  let nextApptId = 5;
  for (const cId of slotFillChildIds) {
    appointments.push({
      appointmentId: nextApptId++,
      childId: cId,
      centreId: 1,
      vaccineId: 1,
      appointmentDate: today,
      timeSlot: '11:00 - 12:00',
      status: 'PENDING',
    });
  }

  // Fill Centre 2 (dailyCapacity: 5) to 4 / 5 on today (Child #3 already has 1, add 3 for Child #10)
  for (let i = 0; i < 3; i += 1) {
    appointments.push({
      appointmentId: nextApptId++,
      childId: 10,
      centreId: 2,
      vaccineId: 1,
      appointmentDate: today,
      timeSlot: '10:00 - 11:00',
      status: 'PENDING',
    });
  }

  await Appointment.insertMany(appointments);

  await VaccinationRecord.insertMany([
    {
      recordId: 1,
      appointmentId: 1,
      childId: 1,
      vaccineId: 1,
      administeredByStaffId: 3,
      doseNumber: 1,
      administeredAt: new Date(),
      remarks: 'Initial BCG dose completed during seed',
    },
  ]);

  console.log('\nSeed data inserted successfully.');
  console.log('=======================================================');
  console.log('SEEDED LOGIN CREDENTIALS:');
  console.log('  ADMIN           : admin@cvms.local          / admin123     (Full Admin Access)');
  console.log('  GUARDIAN        : ahmed.khan@example.com    / guardian123  (Children: #1 Hamza [3/3], #2 Ayesha [0/3])');
  console.log('  GUARDIAN        : sara.ali@example.com      / guardian123  (Children: #3 Zainab [1/3], #4 Bilal [0/3])');
  console.log('  CENTRE_INCHARGE : incharge.lhr1@cvms.local  / staff123     (Centre #1: Cancel Appts, View Stock/Records)');
  console.log('  CENTRE_INCHARGE : incharge.lhr2@cvms.local  / staff123     (Centre #2: Cancel Appts, View Stock/Records)');
  console.log('  MEDICAL         : bilal.tariq@cvms.local    / staff123     (Centre #1: Mark Appts COMPLETED, View Records)');
  console.log('  MEDICAL         : fatima.noor@cvms.local    / staff123     (Centre #2: Mark Appts COMPLETED, View Records)');
  console.log('  STOCKKEEPER     : stock.lhr1@cvms.local     / staff123     (Centre #1: Manage Stock, View Appts Read-Only)');
  console.log('  STOCKKEEPER     : stock.lhr2@cvms.local     / staff123     (Centre #2: Manage Stock, View Appts Read-Only)');
  console.log('-------------------------------------------------------');
  console.log('PRE-SEEDED GUARDRAIL TEST SCENARIOS (for date ' + today + '):');
  console.log('  1. 3-Dose Limit     : Child #1 (Hamza Ahmed) already has 3 active doses.');
  console.log('  2. Out of Stock     : Centre #1 + Vaccine #3 (MMR) has 0 stock.');
  console.log('  3. Time-Slot Limit  : Centre #1, today, slot "11:00 - 12:00" has 14/15 booked (1 left).');
  console.log('  4. Daily Capacity   : Centre #2 (Model Town Clinic), today has 4/5 booked (1 left).');
  console.log('=======================================================\n');

  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
