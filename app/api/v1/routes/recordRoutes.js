const express = require("express");
const {
  createRecord,
  updateRecord,
  getRecords,
  deleteRecord,
  getRecordById,
  SoftdeleteRecord,
} = require("../controllers/finanicalRecordController");
const { protect, restrict } = require("../../../middlewares/authmiddleware");

const recordRouter = express.Router();

recordRouter.post("/record/create", protect, restrict("admin"), createRecord);
recordRouter.put("/records/:id", protect, restrict("admin"), updateRecord);
recordRouter.get(
  "/records",
  protect,
  restrict("admin", "analyst", "viewer"),
  getRecords,
);
recordRouter.get('/record/:id' , protect , restrict("admin" , "analyst" ) , getRecordById)
recordRouter.patch('/records/:id/soft-delete' , protect, restrict("admin") , SoftdeleteRecord);
recordRouter.delete("/records/:id", protect, restrict("admin"), deleteRecord);

module.exports = recordRouter;
