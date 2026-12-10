const express = require("express");
const router = express.Router();

const {
  submitResults,
  submitClassResults,
  getStudentResults,
  getTeacherSubmittedResults,
} = require("../controllers/resultController");
const { protect, authorize } = require("../middlewares/protect");

// Submit multiple subject results
router.post("/submit", protect, authorize("admin", "teacher"), submitResults);

router.post(
  "/submit-class",
  protect,
  authorize("admin", "teacher"),
  submitClassResults,
);

// Get results for a particular student
router.get(
  "/student/:studentId",
  protect,
  authorize("admin", "teacher"),
  getStudentResults,
);

router.get(
  "/teacher-submitted",
  protect,
  authorize("teacher"),
  getTeacherSubmittedResults,
);

module.exports = router;
