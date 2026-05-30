require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Service = require('./models/Service');
const User = require('./models/User');

const services = [
  { ServiceCode: 'SVC001', ServiceName: 'Engine Repair', ServicePrice: 150000 },
  { ServiceCode: 'SVC002', ServiceName: 'Transmission Repair', ServicePrice: 80000 },
  { ServiceCode: 'SVC003', ServiceName: 'Oil Change', ServicePrice: 60000 },
  { ServiceCode: 'SVC004', ServiceName: 'Chain Replacement', ServicePrice: 40000 },
  { ServiceCode: 'SVC005', ServiceName: 'Disc Replacement', ServicePrice: 400000 },
  { ServiceCode: 'SVC006', ServiceName: 'Wheel Alignment', ServicePrice: 5000 },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Seed services
    for (const svc of services) {
      const exists = await Service.findOne({ ServiceCode: svc.ServiceCode });
      if (!exists) {
        await Service.create(svc);
        console.log(`✅ Service seeded: ${svc.ServiceName}`);
      } else {
        console.log(`⏭  Service already exists: ${svc.ServiceName}`);
      }
    }

    // Seed default admin user
    const adminExists = await User.findOne({ Username: 'admin' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('Admin@1234', 10);
      await User.create({
        Username: 'admin',
        Password: hashedPassword,
        Role: 'admin',
      });
      console.log('✅ Admin user seeded: admin / Admin@1234');
    } else {
      console.log('⏭  Admin user already exists');
    }

    console.log('\n🌱 Database seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
