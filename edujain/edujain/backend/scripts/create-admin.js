import "dotenv/config";

import mongoose from "mongoose";

import { connectDatabase } from "../src/config/database.js";
import User from "../src/models/User.js";

async function createAdmin() {
  try {
    const fullName = "Bhuwan Chandra Pandey";
    const email = "work.bhuwan.chandra@gmail.com";
    const password = "123456789101112";

    if (!fullName || !email || !password) {
      throw new Error(
        "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required."
      );
    }

    if (Buffer.byteLength(password, "utf8") < 12) {
      throw new Error("Admin password must contain at least 12 characters.");
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new Error("Admin password cannot exceed 72 bytes.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Invalid admin email address.");
    }

    await connectDatabase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error(
        "An account with this email already exists. No changes were made."
      );
    }

    const admin = await User.create({
      fullName,
      email,
      passwordHash: password,
      role: "admin",
      status: "active",
    });

    console.log("\nAdmin account created successfully!");

    console.log({
      id: admin._id.toString(),
      fullName: admin.fullName,
      email: admin.email,
      role: admin.role,
    });

  } catch (error) {
    console.error("\nAdmin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();