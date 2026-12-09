require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function seedSuperAdmin() {
  const name = (process.env.ADMIN_NAME || '').trim();
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!name || !email || !password) {
    console.error('[Seed Admin] Missing required env vars: ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD.');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('[Seed Admin] ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  await connectDB();

  const existingByEmail = await User.findOne({ email });
  if (existingByEmail) {
    console.log(`[Seed Admin] Account already exists for ${email} (role: ${existingByEmail.role}). Duplicate creation prevented.`);
    await mongoose.disconnect();
    process.exit(0);
  }

  const existingSuperAdmin = await User.findOne({ role: 'super_admin', isDeleted: false });
  if (existingSuperAdmin) {
    console.log(
      `[Seed Admin] A Super Admin account already exists (${existingSuperAdmin.email}). Use the Admin Dashboard to create additional Admin accounts.`
    );
    await mongoose.disconnect();
    process.exit(0);
  }

  const adminUser = await User.create({
    name,
    email,
    password,
    role: 'super_admin',
    status: 'active',
    permissions: ['*'],
  });

  console.log(`[Seed Admin] Initial Super Admin created successfully:`);
  console.log(`  ID:    ${adminUser._id}`);
  console.log(`  Name:  ${adminUser.name}`);
  console.log(`  Email: ${adminUser.email}`);
  console.log(`  Role:  ${adminUser.role}`);

  await mongoose.disconnect();
  process.exit(0);
}

seedSuperAdmin().catch(async (err) => {
  console.error('[Seed Admin] Failed:', err.message);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore
  }
  process.exit(1);
});
