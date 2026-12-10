const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middlewares/protect");

const {
  createTeacher,
  getTeachers,
  singleTeacher,
  getMySubjects,
  getStudentsBySubject,
} = require("../controllers/teacherController");

router.post("/add-teacher", protect, authorize("admin"), createTeacher);
router.get("/get-all-teachers", protect, authorize("admin"), getTeachers);
router.get("/get-teacher", protect, authorize("admin"), singleTeacher);
router.get("/my-subjects", protect, authorize("teacher"), getMySubjects);
router.get(
  "/students/:subjectId",
  protect,
  authorize("teacher"),
  getStudentsBySubject,
);

module.exports = router;
