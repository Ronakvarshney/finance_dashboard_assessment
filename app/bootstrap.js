const express = require("express");
const cors = require("cors");
const ratelimit = require("express-rate-limit");
const helmet = require("helmet");
const config = require("./core/config");
const cookieParser = require("cookie-parser");
const connectDB = require("./db/dbConnect");
const Authrouter = require("./api/v1/routes/authRoute");
const userRouter = require("./api/v1/routes/userRoutes");
const recordRouter = require("./api/v1/routes/recordRoutes");
const dashboardRouter = require("./api/v1/routes/dashboardRoute");
const {
  generalRateLimiter,
  authRateLimiter,
} = require("./middlewares/ratelimiter");

const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: config.cors.origin,
      credentials: config.cors.credentials,
    }),
  );

  app.use(cookieParser());
  app.use(helmet());

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use("/api", generalRateLimiter);
  app.use("/api/v1/auth", authRateLimiter);

  app.use("/api/v1/auth", Authrouter);
  app.use("/api/v1", userRouter);
  app.use("/api/v1", recordRouter);
  app.use("/api/v1/dashboard", dashboardRouter);

  app.get("/health", (req, res) => {
    res.status(200).json({
      success: true,
      message: "Server is running",
      timestamp: new Date().toISOString(),
    });
  });

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: "Route not found",
    });
  });

  return app;
};

const InitializeApp = async () => {
  await connectDB();
  const app = createApp();

  return app;
};

module.exports = {
  createApp,
  InitializeApp,
};
