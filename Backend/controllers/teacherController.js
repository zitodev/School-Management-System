const Teacher = require("../models/teacher");
const Subject = require("../models/subject");
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Student = require("../models/students");

//teacher controller
const createTeacher = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const {
      firstName,
      surname,
      email,
      password,
      confirmPassword,
      assignSubject,
    } = req.body;

    // Validate input
    if (
      !firstName ||
      !surname ||
      !email ||
      !password ||
      !confirmPassword ||
      !assignSubject
    ) {
      return res.status(400).json({
        message: "Please input all required data",
      });
    }

    // Check password match
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    // Check existing teacher
    const existingTeacher = await Teacher.findOne({ email });

    if (existingTeacher) {
      return res.status(400).json({
        message: "Teacher already exists",
      });
    }

    // Check subject
    const existingSubject = await Subject.findById(assignSubject);

    if (!existingSubject) {
      return res.status(400).json({
        message: "Subject does not exist",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Start transaction
    session.startTransaction();

    // Create teacher
    const teacher = await Teacher.create(
      [
        {
          firstName,
          surname,
          email,
          assignSubject,
        },
      ],
      { session },
    );

    // Create user account
    const user = await User.create(
      [
        {
          loginId: teacher[0].email,
          profileId: teacher[0]._id.toString(),
          password: hashedPassword,
          role: "teacher",
        },
      ],
      { session },
    );

    // Commit transaction
    await session.commitTransaction();

    return res.status(201).json({
      message: "Teacher successfully added",
      teacher: teacher[0],
      user: user[0],
    });
  } catch (err) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    return res.status(400).json({
      message: err.message,
    });
  } finally {
    await session.endSession();
  }
};

//get all teachers
const getTeachers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const teachers = await Teacher.find()
      .populate({
        path: "assignSubject",
        select: "subjectName subjectCode",
      })
      .skip(skip)
      .limit(limit);
    if (!teachers) {
      return res.status(404).json({
        message: "No Teacher found",
      });
    }
    const total = await Teacher.countDocuments();

    res.status(200).json({
      message: "List of Teachers",
      total,
      page,
      totalPages: Math.ceil(total / limit),
      teachers,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

//get a single teacher
const singleTeacher = async (req, res) => {
  try {
    const teacherId = req.params.teacherId;
    const teacher = await Teacher.findById(teacherId).populate({
      path: "assignSubject",
      select: "subjectName subjectCode",
      populate: { path: "classId", select: "className section" },
    });
    if (!teacher) {
      return res.status(404).json({
        message: "No Teacher found",
      });
    }
    res.status(200).json({
      message: "Teacher details",
      teacher,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

const getMySubjects = async (req, res) => {
  try {
    // Find logged-in user
    const user = await User.findById(req.userInfo.id);

    if (!user || !user.profileId) {
      return res.status(404).json({
        message: "Teacher account not found",
      });
    }

    // Find teacher profile and assigned subjects
    const teacher = await Teacher.findById(user.profileId).populate({
      path: "assignSubject",
      select: "subjectName subjectCode academicSession classId",
      populate: {
        path: "classId",
        select: "className section",
      },
    });

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher profile not found",
      });
    }

    return res.status(200).json({
      message: "Assigned subjects retrieved successfully",
      subjects: teacher.assignSubject,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

const getStudentsBySubject = async (req, res) => {
  try {
    const { subjectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({
        message: "Invalid subject ID",
      });
    }

    // Find logged-in user
    const user = await User.findById(req.userInfo.id);

    if (!user || !user.profileId) {
      return res.status(404).json({
        message: "Teacher account not found",
      });
    }

    // Find teacher
    const teacher = await Teacher.findById(user.profileId);

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher profile not found",
      });
    }

    // Check whether subject is assigned to teacher
    const isAssigned = teacher.assignSubject.some(
      (id) => id.toString() === subjectId,
    );

    if (!isAssigned) {
      return res.status(403).json({
        message: "You are not assigned to this subject",
      });
    }

    // Find subject and its assigned classes
    const subject = await Subject.findById(subjectId);

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found",
      });
    }

    // Retrieve students in the assigned classes
    const students = await Student.find({
      studentClass: { $in: subject.classId },
      status: "active",
    })
      .select(
        "firstName secondName surname admissionNumber studentClass section",
      )
      .populate("studentClass", "className section")
      .sort({ surname: 1 });

    return res.status(200).json({
      message: "Students retrieved successfully",
      total: students.length,
      students,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

module.exports = {
  createTeacher,
  getTeachers,
  singleTeacher,
  getMySubjects,
  getStudentsBySubject,
};
