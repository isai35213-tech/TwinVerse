
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

dotenv.config();

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({
      email: "admin@twinverse.com"
    });

    if (existingAdmin) {
      console.log("Admin account already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash("Admin@12345", 12);

    await User.create({
      name: "TwinVerse Admin",
      email: "admin@twinverse.com",
      password: hashedPassword,
      role: "Admin"
    });

    console.log("Admin created successfully!");
    console.log("Email: admin@twinverse.com");
    console.log("Password: Admin@12345");
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
