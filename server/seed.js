require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

const HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: true,
  },
  {
    name: 'Vadodara East Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
  {
    name: 'Rajkot West Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: true,
  },
];

async function seed() {
  try {
    await connectDB();

    for (const hubData of HUBS) {
      await Hub.findOneAndUpdate(
        { name: hubData.name, pincode: hubData.pincode },
        { $setOnInsert: hubData },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    }

    const existingAgent = await Customer.findOne({ email: 'agent@swiftparcel.in' });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: 'agent@swiftparcel.in',
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
    }

    const existingCustomer = await Customer.findOne({ email: 'customer@swiftparcel.in' });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('Customer@123', 10);
      await Customer.create({
        name: 'Aarav Patel',
        email: 'customer@swiftparcel.in',
        password: hashedPassword,
        phone: '9876501234',
        role: 'customer',
      });
    }

    const hubCount = await Hub.countDocuments();
    console.log(`Seed complete. Total hubs in database: ${hubCount}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
