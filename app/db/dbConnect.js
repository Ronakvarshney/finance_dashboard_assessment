const mongoose = require("mongoose");
const config = require("../core/config");

const connectDB = async () => {
  try {
    await mongoose.connect(config.Mongodb.uri);
    console.log("Mongodb connected successfully");
  } catch (error) {
    console.error("Mongodb connection error:", error);
    process.exit();
  }
};

module.exports = connectDB ;
