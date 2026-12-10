const express = require("express");
const router = express.Router();

const { createClass, getClassList } = require("../controllers/classController");
const { protect, authorize } = require("../middlewares/protect");

router.post("/create-class", protect, authorize("admin"), createClass);
router.get("/get-class-list", getClassList);

module.exports = router;
