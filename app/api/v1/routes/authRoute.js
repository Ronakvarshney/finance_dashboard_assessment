const express = require("express");
const { loginSchemaValidate } = require("../schemas/authSchema");
const { Login, logout } = require("../controllers/authController");
const validate = require("../../../middlewares/validate");
const { protect } = require("../../../middlewares/authmiddleware");

const Authrouter = express.Router();

Authrouter.post("/login", validate(loginSchemaValidate), Login);
Authrouter.get("/logout", protect, logout);

module.exports = Authrouter;
