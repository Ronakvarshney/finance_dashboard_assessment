const config = require("../../../core/config");
const finanicalrecord = require("../../../models/finanicalrecord");

class DashboardController {
  async getSummary(req, res) {
    try {
      const records = await finanicalrecord.aggregate([
        { $match: { isDeleted: false } },
        {
          $group: {
            _id: "$type",
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]);

      let totalIncome = 0;
      let totalExpense = 0;
      let incomeCount = 0;
      let expenseCount = 0;

      records.forEach((item) => {
        if (item._id === "expense") {
          totalExpense = item.total;
          expenseCount = item.count;
        } else if (item._id === "income") {
          totalIncome = item.total;
          incomeCount = item.count;
        }
      });

      const netBalance = totalIncome - totalExpense;
      return res.status(200).json({
        success: true,
        data: {
          totalIncome,
          totalExpense,
          netBalance,
          incomeCount,
          expenseCount,
          totalRecords: incomeCount + expenseCount,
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

  async getTrends(req, res) {
    try {
      const year = parseInt(req.query.year) || new Date().getFullYear();

      const records = await finanicalrecord.aggregate([
        {
          $match: {
            isDeleted: false,
            date: {
              $gte: new Date(`${year}-01-01`),
              $lte: new Date(`${year}-12-31`),
            },
          },
        },
        {
          $group: {
            _id: {
              type: "$type",
              month: { $month: "$date" },
            },
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.month": 1 } },
      ]);

      const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];

      const trends = months.map((name, indx) => {
        const monthnum = indx + 1;

        const incomedata = records.find(
          (r) => r._id.month === monthnum && r._id.type === "income",
        );
        const expensedata = records.find(
          (r) => r._id.month === monthnum && r._id.type === "expense",
        );

        const income = incomedata?.total || 0;
        const expense = expensedata?.total || 0;

        return {
          month: name,
          monthNum: monthnum,
          income,
          expense,
          net: income - expense,
        };
      });

      return res.status(200).json({
        success: true,
        data: { year, trends },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: config.env === "development" ? error.message : undefined,
      });
    }
  }

  async getInsights(req, res) {
    try {
      const [categoryWise, recentActivity] = await Promise.all([
        finanicalrecord.aggregate([
          { $match: { isDeleted: false } },
          {
            $group: {
              _id: { category: "$category", type: "$type" },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { total: -1 } },
        ]),

        finanicalrecord
          .find({ isDeleted: false })
          .populate("createdBy", "name email")
          .sort({ createdAt: -1 })
          .limit(10)
          .select("amount type category date notes createdAt createdBy"),
      ]);

      const categoryTotals = {};
      categoryWise.forEach((item) => {
        const { category, type } = item._id;
        if (!categoryTotals[category]) {
          categoryTotals[category] = { income: 0, expense: 0, total: 0 };
        }
        categoryTotals[category][type] += item.total;
        if (type === "income") {
          categoryTotals[category].total += item.total;
        } else {
          categoryTotals[category].total -= item.total;
        }
      });

      return res.status(200).json({
        success: true,
        data: {
          categoryWise: categoryTotals,
          recentActivity,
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
}

module.exports = new DashboardController();
