// Usage: WARDEN_EMAIL=warden@hostel.com WARDEN_PASSWORD=Warden@123 npm run seed:warden
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

async function seed() {
  await connectDB();
  const email = (process.env.WARDEN_EMAIL || "warden@findit.local").toLowerCase();
  const password = process.env.WARDEN_PASSWORD || "Warden@12345";

  const existing = await User.findOne({ email });
  if (!existing) {
    await User.create({
      name: "Hostel Warden",
      email,
      password_hash: await bcrypt.hash(password, 10),
      role: "warden",
    });
  }
  console.log(`Warden account ready: ${email}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
