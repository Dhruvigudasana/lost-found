const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Admin = require("./models/Admin");

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ Connected to MongoDB");

    const email = "dhruvigudasana67@gmail.com";
    const password = "123456";

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log("⚠️ Admin already exists!");
      process.exit();
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await Admin.create({
      email,
      password: hashedPassword
    });

    console.log("✅ Admin created successfully!");
    console.log("Email:", email);
    console.log("Password:", password);

    process.exit();
  })
  .catch(err => console.error("❌ MongoDB error:", err));
  