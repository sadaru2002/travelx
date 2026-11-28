import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { UserModel } from '../models/user.model.js';

async function seedAdmin(): Promise<void> {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@travelx.local').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'TravelX@Admin2026!';
  const adminName = process.env.ADMIN_NAME || 'Platform Administrator';

  if (process.env.NODE_ENV === 'production' &&
      (!process.env.ADMIN_PASSWORD || adminPassword === 'TravelX@Admin2026!')) {
    throw new Error('Set a unique ADMIN_PASSWORD before seeding a production administrator');
  }

  console.log(`[auth-service:seed] Seeding admin user: ${adminEmail}`);

  await connectDatabase('travelx_auth');

  const existing = await UserModel.findOne({ email: adminEmail });
  if (existing) {
    console.log(`[auth-service:seed] Admin account already exists (${adminEmail}). Updating credentials.`);
    const hash = await bcrypt.hash(adminPassword, 12);
    existing.passwordHash = hash;
    existing.role = 'admin';
    existing.operatorApproved = true;
    existing.active = true;
    await existing.save();
    console.log(`[auth-service:seed] Admin credentials updated successfully.`);
  } else {
    const hash = await bcrypt.hash(adminPassword, 12);
    await UserModel.create({
      name: adminName,
      email: adminEmail,
      passwordHash: hash,
      role: 'admin',
      operatorApproved: true,
      active: true
    });
    console.log(`[auth-service:seed] Created default administrator (${adminEmail}).`);
  }

  await disconnectDatabase();
}

seedAdmin().catch((err) => {
  console.error('[auth-service:seed] Error seeding admin:', err);
  process.exit(1);
});

