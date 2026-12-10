const mongoose = require("mongoose");

const classSchema = new mongoose.Schema({
  className: {
    type: String,
    enum: ["JSS1", "JSS2", "JSS3", "SS1", "SS2", "SS3"],
    default: "JSS1",
  },
  section: {
    type: String,
    enum: ["Junior", "Senior"],
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});
module.exports = mongoose.model("Schoolclass", classSchema);
