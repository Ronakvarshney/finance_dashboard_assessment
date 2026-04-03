const config = require("../../../core/config");
const { generateToken, sendTokenCookie } = require("../../../core/services");
const User = require("../../../models/User");
const bcrypt = require("bcryptjs");

class AuthController {
  async Login(req, res) {
    try {
      const { email, password, role } = req.body;
      if (!email || !password || !role) {
        return res.status(400).json({
          success: false,
          message: "All fields are required: email, password, role",
        });
      }

      const exisitingUser = await User.findOne({ email }).select("+password");

      console.log(exisitingUser);
      if (!exisitingUser) {
        return res.status(409).json({
          success: false,
          message: "Register first!!",
        });
      }

      if (exisitingUser.status === "inactive") {
        return res.status(403).json({
          success: false,
          message: "Account deactivated. Contact admin.",
        });
      }

      const isHashed = exisitingUser.password.startsWith("$2");

      let ismatch;

      if (isHashed) {
        ismatch = await bcrypt.compare(password, exisitingUser.password);
      } else {
        ismatch = password === exisitingUser.password;
        if (ismatch) {
          exisitingUser.password = await bcrypt.hash(password, 10);
          await exisitingUser.save();
        }
      }

      exisitingUser.lastlogin = new Date();
      await exisitingUser.save();

      const payload = { user_id: exisitingUser._id, role: exisitingUser.role };

      const token = generateToken(payload);

      sendTokenCookie(res, token);

      return res.status(200).json({
        success: true,
        message: "Login successful.",
        data: {
          user: {
            id: exisitingUser._id,
            name: exisitingUser.name,
            email: exisitingUser.email,
            role: exisitingUser.role,
            status: exisitingUser.status,
            lastLogin: exisitingUser.lastLogin,
          },
          token,
        },
      });
    } catch (error) {
      return res.status(500).json({
        message: "Internal Server Error",
        err: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async logout(req, res) {
    try {
      res.cookie("token", "", {
        httpOnly: true,
        expiresIn: new Date(0),
      });

      res.status(200).json({
        success: true,
        message: "Logged out successfully.",
      });
    } catch (error) {
      return res.status(500).json({
        message: "Internal Server Error",
        err: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async getMe(req, res) {
    try {
      const user = await User.findById(req.user._id);
      return res.status(200).json({
        success: true,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            lastLogin: user.lastLogin,
            createdAt: user.createdAt,
          },
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Server error.",
      });
    }
  }
}

module.exports = new AuthController();
