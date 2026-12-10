const express = require("express");
const router = express.Router();

const {
  application,
  getApplication,
} = require("../controllers/admissionController");
const { protect, authorize } = require("../middlewares/protect");

router.post("/application", application);
router.get(
  "/get-application-list",
  protect,
  authorize("admin"),
  getApplication,
);
module.exports = router;
