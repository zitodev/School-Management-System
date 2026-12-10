const User = require("../models/user");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const generatedToken = require("../utility/generateToken");
const admissionApplication = require("../models/admission");

//user registration
const registerUser = async (req, res) => {
  try {
    const { loginId, password } = req.body;
    //check for input validation
    if (!loginId || !password) {
      return res.status(400).json({
        message: "please input all filled",
      });
    }
    //hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    //create admin
    const newAdmin = await User.create({
      loginId,
      password: hashedPassword,
      role: "admin",
    });
    res.status(200).json({
      message: "Admin registration was successful",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

//login controller
const loginUser = async (req, res) => {
  try {
    const { loginId, password } = req.body;
    //validate user input
    if (!loginId || !password) {
      return res.status(400).json({
        message: "Please input your loginId and password to login",
      });
    }
    //check if user have an account or not
    const user = await User.findOne({ loginId });
    if (!user) {
      return res.status(404).json({
        message: "User doesn't exist, please register",
      });
    }
    //check for correct password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "incorrect password",
      });
    }
    //generate a token
    const accessToken = generatedToken.accessToken(user._id, user.role);
    const refreshToken = generatedToken.refreshToken(user._id, user.role);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",

      maxAge: 30 * 60 * 1000, //30 minutes
    });
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",

      maxAge: 7 * 24 * 60 * 60 * 1000, //7 days
    });
    // Send user information
    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        role: user.role,
        profileId: user.profileId,
        loginId: user.loginId,
      },
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmNewPassword } = req.body;
    const userId = req.userInfo.id;

    //validate input from user
    if (!oldPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({
        message: "Please input the required field",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "please login first, before changing updating password",
      });
    }

    //compare password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Old password is incorrect",
      });
    }
    //hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    //update the new password
    user.password = hashedPassword;
    await user.save();
    res.status(200).json({
      message: "password update successful",
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  resetPassword,
};
