const express = require("express");
const router = express.Router();

const { generateReportCard } = require("../controllers/reportController");

const { protect, authorize } = require("../middlewares/protect");

router.get(
  "/:studentId",
  protect,
  authorize("admin", "teacher", "student"),
  generateReportCard,
);

module.exports = router;
