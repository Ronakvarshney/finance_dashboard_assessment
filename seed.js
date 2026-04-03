const connectDB = require("./app/db/dbConnect");
const User = require("./app/models/User");

const seedAdmin = async () => {
  try {
    await connectDB();
    const existing = await User.findOne({ email: "admin@company.com" });
    if (existing) {
      console.log("Admin already exists");
      process.exit(0);
    }

    await User.create({
      name: "admin_1",
      email: "admin@company.com",
      password: "Admin@123",
      role: "admin",
      status: "active",
    });

    console.log("Admin seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

seedAdmin();
