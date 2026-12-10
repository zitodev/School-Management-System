const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  resetPassword,
} = require("../controllers/authController");
const { protect, refreshToken, logoutUser } = require("../middlewares/protect");

router.post("/register-user", registerUser);
router.post("/login-user", loginUser);
router.put("/update-password", protect, resetPassword);
router.post("/refreshToken", refreshToken);
router.post("/logout", protect, logoutUser);

module.exports = router;
