const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  loginId: {
    type: String,
    unique: true,
    required: true,
  },
  profileId: {
    type: String,
  },
  email: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["admin", "teacher", "student", "parent"],
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});

module.exports = mongoose.model("User", userSchema);
