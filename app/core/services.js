const jwt = require("jsonwebtoken");
const config = require("./config");

const generateToken = (payload) => {
  if (!payload) throw new Error("Payload is required to generate token");
  
  return jwt.sign(payload, config.JWT.secret, {
    expiresIn: config.JWT.expiresIn || "7d",
  });
};

const sendTokenCookie = (res, token) => {
  if (!token) throw new Error("Token is required");

  return res.cookie("token", token, {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: "strict",
    httpOnly: true,
    secure: config.env === "production",
  });
};

module.exports = { generateToken, sendTokenCookie };