const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  subjectName: {
    type: String,
  },
  subjectCode: {
    type: String,
    unique: true,
  },
  classId: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Schoolclass",
    },
  ],
  academicSession: {
    type: String,
    enum: ["First Term", "Second Term", "Third Term"],
  },
});

module.exports = mongoose.model("Subject", subjectSchema);
