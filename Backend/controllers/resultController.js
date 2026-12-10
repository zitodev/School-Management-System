const Student = require("../models/students");
const Subject = require("../models/subject");
const Result = require("../models/result");
const mongoose = require("mongoose");
const User = require("../models/user");
const Teacher = require("../models/teacher");

const calculateGrade = (score) => {
  if (score >= 70) return "A";
  if (score >= 60) return "B";
  if (score >= 50) return "C";
  if (score >= 45) return "D";
  if (score >= 40) return "E";
  return "F";
};

// Submit multiple subject results
const submitResults = async (req, res) => {
  try {
    const { student, subjects, academicSession, academicYear } = req.body;

    // Validate required fields
    if (!student || !academicSession || !academicYear) {
      return res.status(400).json({
        message: "Student, academic session and academic year are required",
      });
    }

    if (!Array.isArray(subjects) || subjects.length === 0) {
      return res.status(400).json({
        message: "Please provide at least one subject result",
      });
    }

    // Check if student exists
    const studentExists = await Student.findById(student);

    if (!studentExists) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    // Validate subject IDs, scores and duplicates
    const subjectIds = subjects.map((item) => item.subject);

    if (subjectIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({
        message: "One or more subject IDs are invalid",
      });
    }

    // Check for duplicate subject IDs
    if (new Set(subjectIds.map(String)).size !== subjectIds.length) {
      return res.status(400).json({
        message: "Duplicate subjects are not allowed",
      });
    }

    // Validate scores
    for (const item of subjects) {
      if (
        typeof item.score !== "number" ||
        !Number.isFinite(item.score) ||
        item.score < 0 ||
        item.score > 100
      ) {
        return res.status(400).json({
          message: "Each subject score must be between 0 and 100",
        });
      }
    }

    // Check if all subjects exist
    const existingSubjects = await Subject.find({
      _id: { $in: subjectIds },
    });

    if (existingSubjects.length !== subjectIds.length) {
      return res.status(404).json({
        message: "One or more subjects were not found",
      });
    }

    //Teacher Authentication: Ensure that the teacher submitting the results is authorized to do so for the given subjects
    if (req.userInfo.role === "teacher") {
      //find login user
      const loggedInuser = await User.findById(req.userInfo.id);

      if (!loggedInuser) {
        return res.status(404).json({
          message: "Teacher account not found",
        });
      }

      //find teacher
      const teacher = await Teacher.findById(loggedInuser.profileId);

      if (!teacher) {
        return res.status(404).json({
          message: "Teacher profile not found",
        });
      }

      // Check that teacher is assigned to every selected subject
      const assignedSubjects = teacher.assignSubject.map((id) => id.toString());

      const unauthorizedSubject = subjectIds.some(
        (id) => !assignedSubjects.includes(id.toString()),
      );

      if (unauthorizedSubject) {
        return res.status(403).json({
          message: "You are not assigned to one or more selected subjects",
        });
      }

      // Check that student's class belongs to each selected subject
      for (const subject of existingSubjects) {
        const classIsAssigned = subject.classId.some(
          (classId) =>
            classId.toString() === studentExists.studentClass.toString(),
        );

        if (!classIsAssigned) {
          return res.status(403).json({
            message: `You cannot submit results for ${subject.subjectName}. The student does not belong to its assigned class.`,
          });
        }
      }
    }

    // Prevent teachers from changing previously submitted results
    if (req.userInfo.role === "teacher") {
      const existingResults = await Result.find({
        student,
        subject: { $in: subjectIds },
        academicSession,
        academicYear,
      }).select("subject");

      if (existingResults.length > 0) {
        return res.status(409).json({
          message:
            "One or more results have already been submitted. Scores are locked.",
        });
      }
    }

    // Prepare bulk operations
    const operations = subjects.map((item) => ({
      updateOne: {
        filter: {
          student,
          subject: item.subject,
          academicSession,
          academicYear,
        },

        update: {
          $set: {
            score: item.score,
            grade: calculateGrade(item.score),
          },

          $setOnInsert: {
            student,
            subject: item.subject,
            academicSession,
            academicYear,
          },
        },

        upsert: true,
      },
    }));

    // Save or update all results
    await Result.bulkWrite(operations);

    // Retrieve submitted results
    const results = await Result.find({
      student,
      academicSession,
      academicYear,
    }).populate("subject");

    return res.status(200).json({
      message: "Student results submitted successfully",
      totalSubjects: results.length,
      results,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error submitting results",
      error: error.message,
    });
  }
};

// Submit results for an entire class at once
const submitClassResults = async (req, res) => {
  try {
    const { subject, classId, academicSession, academicYear, results } =
      req.body;

    // Validate required fields
    if (!subject || !classId || !academicSession || !academicYear) {
      return res.status(400).json({
        message:
          "Subject, class, academic session and academic year are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(subject) ||
      !mongoose.Types.ObjectId.isValid(classId)
    ) {
      return res.status(400).json({
        message: "Invalid subject or class ID",
      });
    }

    if (!Array.isArray(results) || results.length === 0) {
      return res.status(400).json({
        message: "Please provide student scores",
      });
    }

    // Validate student IDs and scores
    for (const item of results) {
      if (!item.student || !mongoose.Types.ObjectId.isValid(item.student)) {
        return res.status(400).json({
          message: "One or more student IDs are invalid",
        });
      }

      if (
        typeof item.score !== "number" ||
        !Number.isFinite(item.score) ||
        item.score < 0 ||
        item.score > 100
      ) {
        return res.status(400).json({
          message: "Every student score must be between 0 and 100",
        });
      }
    }

    // Prevent duplicate students in the same submission
    const studentIds = results.map((item) => item.student.toString());

    if (new Set(studentIds).size !== studentIds.length) {
      return res.status(400).json({
        message: "A student cannot appear more than once",
      });
    }

    // Find subject
    const subjectExists = await Subject.findById(subject);

    if (!subjectExists) {
      return res.status(404).json({
        message: "Subject not found",
      });
    }

    // Check that the selected class belongs to this subject
    const classIsAssigned = subjectExists.classId.some(
      (id) => id.toString() === classId,
    );

    if (!classIsAssigned) {
      return res.status(403).json({
        message: "This subject is not assigned to the selected class",
      });
    }

    // Check teacher authorization
    if (req.userInfo.role === "teacher") {
      const loggedInUser = await User.findById(req.userInfo.id);

      if (!loggedInUser || !loggedInUser.profileId) {
        return res.status(404).json({
          message: "Teacher account not found",
        });
      }

      const teacher = await Teacher.findById(loggedInUser.profileId);

      if (!teacher) {
        return res.status(404).json({
          message: "Teacher profile not found",
        });
      }

      const isAssigned = teacher.assignSubject.some(
        (id) => id.toString() === subject,
      );

      if (!isAssigned) {
        return res.status(403).json({
          message: "You are not assigned to this subject",
        });
      }
    }

    // Confirm all students exist and belong to the selected class
    const students = await Student.find({
      _id: { $in: studentIds },
      studentClass: classId,
      status: "active",
    }).select("_id");

    if (students.length !== results.length) {
      return res.status(400).json({
        message:
          "One or more students do not belong to this class or are not active",
      });
    }

    // Prepare bulk operations

    // Check whether any student already has a submitted result
    const existingResults = await Result.find({
      student: { $in: studentIds },
      subject,
      academicSession,
      academicYear,
    }).select("student");

    if (existingResults.length > 0) {
      return res.status(409).json({
        message:
          "Results have already been submitted for one or more students. Scores are locked.",
        totalAlreadySubmitted: existingResults.length,
      });
    }

    // Prepare bulk operations without allowing existing scores to change
    const operations = results.map((item) => ({
      updateOne: {
        filter: {
          student: item.student,
          subject,
          academicSession,
          academicYear,
        },
        update: {
          $setOnInsert: {
            student: item.student,
            subject,
            academicSession,
            academicYear,
            score: item.score,
            grade: calculateGrade(item.score),
          },
        },
        upsert: true,
      },
    }));

    // Save all student results
    await Result.bulkWrite(operations);

    return res.status(200).json({
      message: "Class results submitted successfully",
      totalStudents: results.length,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error submitting class results",
      error: error.message,
    });
  }
};

// Get student results
const getStudentResults = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { academicSession, academicYear } = req.query;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        message: "Invalid student ID",
      });
    }

    const results = await Result.find({
      student: studentId,
      ...(academicSession && { academicSession }),
      ...(academicYear && { academicYear }),
    })
      .populate("student")
      .populate("subject");

    if (!results.length) {
      return res.status(404).json({
        message: "No results found for this student",
      });
    }

    return res.status(200).json({
      message: "Student results retrieved successfully",
      totalSubjects: results.length,
      results,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error retrieving student results",
      error: error.message,
    });
  }
};

// Get results submitted by the logged-in teacher
const getTeacherSubmittedResults = async (req, res) => {
  try {
    const { academicSession, academicYear } = req.query;

    // Find logged-in user
    const loggedInUser = await User.findById(req.userInfo.id);

    if (!loggedInUser || !loggedInUser.profileId) {
      return res.status(404).json({
        message: "Teacher account not found",
      });
    }

    // Find teacher profile
    const teacher = await Teacher.findById(loggedInUser.profileId);

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher profile not found",
      });
    }

    // Get results for subjects assigned to this teacher
    const results = await Result.find({
      subject: { $in: teacher.assignSubject },
      ...(academicSession && { academicSession }),
      ...(academicYear && { academicYear }),
    })
      .populate({
        path: "student",
        select: "firstName secondName surname admissionNumber studentClass",
        populate: {
          path: "studentClass",
          select: "className section",
        },
      })
      .populate("subject", "subjectName subjectCode")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Submitted results retrieved successfully",
      totalResults: results.length,
      results,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error retrieving submitted results",
      error: error.message,
    });
  }
};

module.exports = {
  submitResults,
  submitClassResults,
  getStudentResults,
  getTeacherSubmittedResults,
};
