const express = require("express");
const { restrict, protect } = require("../../../middlewares/authmiddleware");
const { getTrends, getSummary, getInsights } = require("../controllers/dashboardController");

const dashboardRouter = express.Router();

dashboardRouter.get(
  "/summary",
  protect,
  restrict("viewer", "admin", "analyst"), getSummary
);
dashboardRouter.get("/trends", protect, restrict("admin", "analyst") , getTrends);
dashboardRouter.get("/insights", protect, restrict("admin", "analyst") , getInsights);

module.exports = dashboardRouter;
