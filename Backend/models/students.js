const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  firstName: {
    type: String,
    required: true,
  },
  secondName: {
    type: String,
    required: true,
  },
  surname: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    unique: true,
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "active", "rejected"],
    default: "pending",
  },
  admissionNumber: {
    type: String,
    unique: true,
  },
  phone: {
    type: String,
  },
  studentClass: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Schoolclass",
    required: true,
  },
  section: {
    type: String,
    enum: ["Junior", "Senior"],
    required: true,
  },
});

module.exports = mongoose.model("Student", studentSchema);
