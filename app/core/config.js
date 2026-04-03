require("dotenv").config();

const config = {
  port: process.env.PORT || 3000,

  cors: {
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  },

  Mongodb: {
    uri:
      process.env.MONGODB_URI ||
      "mongodb://localhost:27017/dashboard_assessment",
  },
  JWT: {
    secret: process.env.JWT_SECRET || "ronak",
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },
  env: process.env.ENVIRONMENT || "development",
};

module.exports = config;
