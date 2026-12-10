const express = require("express");
const router = express.Router();

const {
  approveStudent,
  rejectStudent,
  getStudents,
  getStudentById,
  updateStudent,
} = require("../controllers/studentController");

const { protect, authorize } = require("../middlewares/protect");

router.get(
  "/create-student/:applicationId",
  protect,
  authorize("admin"),
  approveStudent,
);
router.get("/get-students", protect, authorize("admin"), getStudents);
router.get("/student/:studentId", protect, getStudentById);
router.put(
  "/update-student/:studentId",
  protect,
  authorize("admin"),
  updateStudent,
);
router.put(
  "/reject-student/:applicationId",
  protect,
  authorize("admin"),
  rejectStudent,
);
module.exports = router;
