const jwt = require("jsonwebtoken");
const { accessToken } = require("../utility/generateToken");
const User = require("../models/user");
const Teacher = require("../models/teacher");

//verify the cookie
const protect = (req, res, next) => {
  const cookie = req.cookies.accessToken;
  //check if cookie is available
  if (!cookie) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }
  try {
    const decoded = jwt.verify(cookie, process.env.JWT_SECREET);
    req.userInfo = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid Token",
    });
  }
};

//refresh token/cookie endpoint
const refreshToken = async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECREET);

    const user = await User.findById(decoded.id).select(
      "profileId role loginId",
    );

    if (!user) {
      return res.status(401).json({
        message: "User account not found",
      });
    }

    let teacherName = "";

    // Retrieve teacher's name
    if (user.role === "teacher" && user.profileId) {
      const teacher = await Teacher.findById(user.profileId).select(
        "firstName surname",
      );

      if (teacher) {
        teacherName = `${teacher.firstName} ${teacher.surname}`;
      }
    }

    const newAccessToken = accessToken(decoded.id, decoded.role);

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",

      maxAge: 30 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Session restored successfully",
      user: {
        id: user._id,
        role: user.role,
        profileId: user.profileId,
        loginId: user.loginId,
        teacherName,
      },
    });
  } catch (err) {
    return res.status(401).json({
      message: "Invalid refresh token",
    });
  }
};

//authorization controller
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.userInfo.role)) {
      return res.status(403).json({
        message: "Restricted Page",
      });
    }
    next();
  };
};

//logout controller
const logoutUser = (req, res) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  res.status(200).json({
    message: "Logged out successfully",
  });
};

module.exports = {
  protect,
  refreshToken,
  authorize,
  logoutUser,
};
