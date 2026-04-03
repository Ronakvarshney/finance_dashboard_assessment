const { default: mongoose } = require("mongoose");

const finanicalRecordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount cannot be 0"],
    },

    type: {
      type: String,
      required: [true, "Type is required"],
      enum: {
        values: ["expense", "income"],
        message: "Type must be income or expense",
      },
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: [
          "salary",
          "food",
          "travel",
          "marketing",
          "utilities",
          "rent",
          "medical",
          "other",
        ],
        message: "Invalid category",
      },
    },

    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },

    notes: {
      type: String,
      required: [true, "Note is required"],
      trim: true,
      maxlength: [500, "Note cannot exceeds 500 characters"],
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    deletedAt: {
      type: Date,
      default: null,
    },

    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("FinancialRecord", finanicalRecordSchema);
