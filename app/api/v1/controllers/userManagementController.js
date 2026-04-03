const config = require("../../../core/config");
const User = require("../../../models/User");

class UserController {
  async CreateUser(req, res) {
    try {
      const { userRole, name, email, password, status } = req.body;

      if (!userRole || !name || !email || !password || !status) {
        return res.status(400).json({
          success: false,
          message:
            "All fields are required: name, email, password, userRole, status",
        });
      }

      const allowedRoles = ["viewer", "analyst"];
      if (!allowedRoles.includes(userRole)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role. Allowed roles: viewer, analyst",
        });
      }

      const allowedStatus = ["active", "inactive"];
      if (!allowedStatus.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status. Allowed: active, inactive",
        });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already registered.",
        });
      }
      const newUser = await User.create({
        name,
        email,
        password,
        status,
        role: userRole,
      });

      return res.status(201).json({
        success: true,
        message: `New ${newUser.role} created successfully.`,
        data: {
          user: {
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            status: newUser.status,
            createdAt: newUser.createdAt,
          },
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async updateRole(req, res) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: "id not exists in params",
        });
      }

      if (!role) {
        return res.status(400).json({
          success: false,
          message: "Role is required",
        });
      }

      const allowedRoles = ["viewer", "analyst", "admin"];
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role. allowed: viewer, analyst, admin",
        });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      if (user._id.toString() === req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "You cannot change your own role",
        });
      }

      if (user.role === role) {
        return res.status(400).json({
          success: false,
          message: `user already has the role: ${role}`,
        });
      }

      user.role = role;
      await user.save();

      return res.status(200).json({
        success: true,
        message: `User role updated to ${role} successfully`,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
          },
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({
          success: false,
          message: "id not exists in params",
        });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      if (user._id.toString() === req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "you cannot delete your own account",
        });
      }

      await User.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: "User deleted successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      if (!id) {
        return res.status(400).json({
          success: false,
          message: "id not exists in params",
        });
      }

      const allowedStatus = ["active", "inactive"];
      if (!allowedStatus.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status. allowed: active , inactive",
        });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      if (user._id.toString() === req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "you cannot deactivate your own account",
        });
      }

      if (user.status === status) {
        return res.status(400).json({
          success: false,
          message: `User is already ${status}`,
        });
      }

      user.status = status;
      await user.save();

      return res.status(200).json({
        success: true,
        message: "user status updated successfully",
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
          },
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async getallUsers(req, res) {
    try {
      const users = await User.find({
        role: { $in: ["viewer", "analyst"] },
      }).select("-password"); 

      return res.status(200).json({
        success: true,
        message: "Users fetched successfully",
        data: { users },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }
}

module.exports = new UserController();
