const mongoose = require('mongoose');
const argon2 = require('argon2');
const config = require('../config');
const User = require('../modules/user/model');
const Gym = require('../modules/gym/model');

const seedSuperAdmin = async () => {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB');

    const existingSuperAdmin = await User.findOne({ role: 'superAdmin' });

    if (existingSuperAdmin) {
      console.log('Super Admin already exists');
      await mongoose.connection.close();
      return;
    }

    const hashedPassword = await argon2.hash('SuperAdmin@123');

    const superAdmin = await User.create({
      username: 'superadmin',
      password: hashedPassword,
      role: 'superAdmin',
      fullName: 'Super Administrator',
      email: 'superadmin@gymsaas.com',
      isActive: true,
    });

    console.log('Super Admin created successfully');
    console.log('Username: superadmin');
    console.log('Password: SuperAdmin@123');

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding super admin:', error);
    process.exit(1);
  }
};

seedSuperAdmin();
