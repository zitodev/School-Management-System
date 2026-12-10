const express = require("express");
const router = express.Router();

const {
  createSubject,
  getSubjects,
  getSubject,
} = require("../controllers/subjectController");

const { protect, authorize } = require("../middlewares/protect");

router.post("/create-subject", protect, authorize("admin"), createSubject);
router.get("/get-subjects", getSubjects);
router.get("/get-subject/:subjectId", getSubject);
module.exports = router;
