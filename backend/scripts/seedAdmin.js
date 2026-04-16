require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const seedAdmin = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/military_asset_management";
    await mongoose.connect(uri);

    const existing = await User.findOne({ email: "admin@military.local" });
    if (existing) {
      console.log("Admin user already exists");
      process.exit(0);
    }

    await User.create({
      name: "System Admin",
      email: "admin@military.local",
      password: "Admin@123",
      role: "ADMIN"
    });

    console.log("Admin user created: admin@military.local / Admin@123");
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

seedAdmin();
