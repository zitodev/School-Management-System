const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
    },

    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject",
        required: true,
    },

    score: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
    },

    grade: {
        type: String,
        enum: ["A", "B", "C", "D", "E", "F"],
        required: true,
    },

    academicSession: {
        type: String,
        enum: ["First Term", "Second Term", "Third Term"],
        required: true,
    },

    academicYear: {
        type: String,
        required: true,
    },

}, { timestamps: true });

resultSchema.index(
    {
        student: 1,
        subject: 1,
        academicSession: 1,
        academicYear: 1,
    },
    { unique: true }
);

module.exports = mongoose.model("Result", resultSchema);