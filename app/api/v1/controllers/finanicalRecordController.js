const config = require("../../../core/config");
const finanicalrecord = require("../../../models/finanicalrecord");

class RecordController {
  async createRecord(req, res) {
    try {
      const { amount, type, category, date, notes } = req.body;
      if (!amount || !type || !category || !date) {
        return res.status(400).json({
          success: false,
          message: "required fields: amount, type, category, date",
        });
      }

      const allowedTypes = ["income", "expense"];
      if (!allowedTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "invalid type. Allowed: income, expense",
        });
      }

      if (isNaN(amount) || Number(amount) <= 0) {
        return res.status(400).json({
          success: false,
          message: "Amount must be a positive number",
        });
      }

      const allowedcategories = [
        "salary",
        "food",
        "travel",
        "marketing",
        "utilities",
        "rent",
        "medical",
        "other",
      ];
      if (!allowedcategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category. Allowed: ${allowedcategories.join(", ")}`,
        });
      }

      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date format",
        });
      }


      const record = await finanicalrecord.create({
        amount: Number(amount),
        type,
        category,
        date: parsedDate,
        notes,
        createdBy: req.user._id,
      });
      return res.status(201).json({
        success: true,
        message: "Financial record created successfully",
        data: { record },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async SoftdeleteRecord(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: "Record ID is required",
        });
      }
      const record = await finanicalrecord.findById(id);
      if (!record) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      if (record.isDeleted) {
        return res.status(400).json({
          success: false,
          message: "Record is already deleted",
        });
      }

      record.isDeleted = true;
      record.deletedAt = new Date();
      record.deletedBy = req.user._id;
      await record.save();

      return res.status(200).json({
        success: true,
        message: "Record soft deleted successfully",
      });
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid record ID format",
        });
      }
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async deleteRecord(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({
          success: false,
          message: "Record ID is required",
        });
      }

      const record = await finanicalrecord.findById(id);
      if (!record) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }
      await finanicalrecord.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: "Record permanently deleted successfully",
      });
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid record ID format",
        });
      }
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async getRecords(req, res) {
    try {
      const {
        type,
        category,
        startDate,
        endDate,
        search,
        page = 1,
        limit = 10,
      } = req.query;

      const filter = {};
      filter.isDeleted = false;

      if (type) {
        if (!["income", "expense"].includes(type)) {
          return res.status(400).json({
            success: false,
            message: "Invalid type. Allowed: income, expense",
          });
        }
        filter.type = type;
      }

      if (category) {
        const allowedcategories = [
          "salary",
          "food",
          "travel",
          "marketing",
          "utilities",
          "rent",
          "medical",
          "other",
        ];
        if (!allowedcategories.includes(category)) {
          return res.status(400).json({
            success: false,
            message: `Invalid category. Allowed: ${allowedcategories.join(", ")}`,
          });
        }
        filter.category = category;
      }

      if (startDate || endDate) {
        filter.date = {};
        if (startDate) filter.date.$gte = new Date(startDate);
        if (endDate) filter.date.$lte = new Date(endDate);
      }

      if (search) {
        filter.notes = { $regex: search, $options: "i" };
      }

      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.max(1, parseInt(limit));
      const skip = (pageNum - 1) * limitNum;

      const [totalRecords, records] = await Promise.all([
        finanicalrecord.countDocuments(filter),
        finanicalrecord
          .find(filter)
          .populate("createdBy", "name email")
          .sort({ date: -1 })
          .skip(skip)
          .limit(limitNum),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          records,
          pagination: {
            totalRecords,
            totalPages: Math.ceil(totalRecords / limitNum),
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

  async updateRecord(req, res) {
    try {
      const { id } = req.params;
      const { amount, type, notes, category, date } = req.body;
      if (!amount && !type && !category && !date && !notes) {
        return res.status(400).json({
          success: false,
          message: "At least one field is required to update",
        });
      }

      const record = await finanicalrecord.findById(id);
      if (!record || record.isDeleted) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      const allowedTypes = ["income", "expense"];

      if (type && !allowedTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid type. Allowed: income, expense",
        });
      }

      if (amount !== undefined && (isNaN(amount) || Number(amount) <= 0)) {
        return res.status(400).json({
          success: false,
          message: "Amount must be a positive number",
        });
      }

      const allowedcategories = [
        "salary",
        "food",
        "travel",
        "marketing",
        "utilities",
        "rent",
        "medical",
        "other",
      ];
      if (category && !allowedcategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category. Allowed: ${allowedcategories.join(", ")}`,
        });
      }

      if (date) {
        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid date format",
          });
        }
        record.date = parsedDate;
      }

      if (amount) record.amount = Number(amount);
      if (type) record.type = type;
      if (category) record.category = category;
      if (notes !== undefined) record.notes = notes;
      record.updatedBy = req.user._id;

      await record.save();

      return res.status(200).json({
        success: true,
        message: "Record updated successfully",
        data: { record },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async getRecordById(req, res) {
    try {
      const { id } = req.params;

      const record = await finanicalrecord
        .findById(id)
        .where({ isDeleted: false })
        .populate("createdBy", "name email")
        .populate("updatedBy", "name email");

      if (!record) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: { record },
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

module.exports = new RecordController();
