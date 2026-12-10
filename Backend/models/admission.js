const mongoose = require("mongoose");

const admissionSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
  },
  secondName:{
    type: String,
    required: true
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
  phone: {
    type: String,
  },
  password: {
    type: String,
    required: true,
  },
  selectedClass: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Schoolclass",
      required: true,
    },
  ],
  section: {
    type: String,
    enum: ["Junior", "Senior"],
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("AdmissionApplication", admissionSchema);
