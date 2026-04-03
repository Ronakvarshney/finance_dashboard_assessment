const express = require("express");
const { protect, restrict } = require("../../../middlewares/authmiddleware");
const {
  CreateUser,
  updateRole,
  deleteUser,
  updateStatus,
  getallUsers,
} = require("../controllers/userManagementController");
const validate = require("../../../middlewares/validate");
const createUserSchema = require("../schemas/userSchema");

const userRouter = express.Router();

userRouter.post("/create/user", validate(createUserSchema),  protect , restrict("admin"), CreateUser);
userRouter.patch("/users/:id/role", protect, restrict("admin"), updateRole);
userRouter.patch("/users/:id/status", protect, restrict("admin"), updateStatus);
userRouter.delete("/users/:id", protect, restrict("admin"), deleteUser);
userRouter.get("/users", protect, restrict("admin"), getallUsers);

module.exports = userRouter;
