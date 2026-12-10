const Student = require("../models/students");
const Result = require("../models/result");
const mongoose = require("mongoose");
const User = require("../models/user");

// Calculate grade
const calculateGrade = (score) => {
  if (score >= 70) return "A (Excellent)";
  if (score >= 60) return "B (Very Good)";
  if (score >= 50) return "C (Good)";
  if (score >= 45) return "D (Pass)";
  if (score >= 40) return "E (Weak Pass)";
  return "F (Failed)";
};

// Generate student report card
exports.generateReportCard = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { academicSession, academicYear } = req.query;

    // 1. Validate request parameters
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        message: "Invalid student ID",
      });
    }

    if (!academicSession || !academicYear) {
      return res.status(400).json({
        message: "Academic session and academic year are required",
      });
    }

    // Verify that a student can only access their own report
    if (req.userInfo.role === "student") {
      const loggedInUser = await User.findById(req.userInfo.id).select(
        "profileId",
      );

      if (!loggedInUser || !loggedInUser.profileId) {
        return res.status(403).json({
          message: "Student profile not found",
        });
      }

      if (loggedInUser.profileId.toString() !== studentId) {
        return res.status(403).json({
          message: "You are not authorized to view this report",
        });
      }
    }

    // 2. Find student
    const student = await Student.findById(studentId).populate("studentClass");

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    // 3. Get student's subject results
    const results = await Result.find({
      student: studentId,
      academicSession,
      academicYear,
    }).populate("subject");

    if (!results.length) {
      return res.status(404).json({
        message: "No results found for this student",
      });
    }

    // 4. Calculate total score
    const totalScore = results.reduce(
      (total, result) => total + result.score,
      0,
    );

    // 5. Calculate average score
    const averageScore = totalScore / results.length;

    // 6. Calculate overall grade
    const overallGrade = calculateGrade(averageScore);

    // 7. Find students in the same class
    const classmates = await Student.find({
      studentClass: student.studentClass._id,
      status: "active",
    }).select("_id");

    const classStudentIds = classmates.map((item) => item._id);

    // Include the current student if not already in the list
    if (!classStudentIds.some((id) => id.toString() === studentId)) {
      classStudentIds.push(student._id);
    }

    // 8. Retrieve results for all students in the class
    const classResults = await Result.find({
      student: { $in: classStudentIds },
      academicSession,
      academicYear,
    }).select("student score");

    // 9. Calculate each student's total and average
    const studentPerformance = {};

    for (const result of classResults) {
      const id = result.student.toString();

      if (!studentPerformance[id]) {
        studentPerformance[id] = {
          totalScore: 0,
          totalSubjects: 0,
        };
      }

      studentPerformance[id].totalScore += result.score;
      studentPerformance[id].totalSubjects += 1;
    }

    // 10. Generate averages for all students
    const rankings = Object.entries(studentPerformance).map(
      ([id, performance]) => ({
        studentId: id,
        average: performance.totalScore / performance.totalSubjects,
      }),
    );

    // 11. Sort students by average (highest first)
    rankings.sort((a, b) => b.average - a.average);

    // 12. Calculate class position
    const classPosition =
      1 + rankings.filter((item) => item.average > averageScore).length;

    // 13. Return report card
    return res.status(200).json({
      message: "Report card generated successfully",

      reportCard: {
        student: {
          id: student._id,
          name: `${student.firstName} ${student.secondName} ${student.surname}`,
          admissionNumber: student.admissionNumber,
          studentClass: student.studentClass,
          section: student.section,
        },

        academicSession,
        academicYear,

        subjects: results.map((result) => ({
          subject: result.subject,
          score: result.score,
          grade: result.grade,
        })),

        summary: {
          totalSubjects: results.length,
          totalScore,
          averageScore: Number(averageScore.toFixed(2)),
          overallGrade,
          classPosition,
          classSize: rankings.length,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error generating report card",
      error: error.message,
    });
  }
};
