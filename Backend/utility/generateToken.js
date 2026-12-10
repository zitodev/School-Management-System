const jwt = require("jsonwebtoken");

const accessToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECREET, { expiresIn: "30m" });
};

const refreshToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_REFRESH_SECREET, {
    expiresIn: "7d",
  });
};

module.exports = {
  accessToken,
  refreshToken,
};
