const Student = require("../models/students");
const admissionApplication = require("../models/admission");
const User = require("../models/user");

//student controller
const approveStudent = async (req, res) => {
  try {
    const application = await admissionApplication.findById(
      req.params.applicationId,
    );
    if (!application) {
      return res.status(404).json({
        message: "Application not found!",
      });
    }

    //generate admission number
    const admissionNumber = "ST" + Date.now();
    //create student
    const student = await Student.create({
      firstName: application.firstName,
      secondName: application.secondName,
      surname: application.surname,
      admissionNumber,
      phone: application.phone,
      email: application.email,
      status: "active",
      studentClass: application.selectedClass,
      section: application.section,
    });
    //create user
    const user = await User.create({
      loginId: admissionNumber,
      password: application.password,
      role: "student",
      email: application.email,
      profileId: student._id,
    });
    //update application
    application.status = "approved";
    await application.save();

    res.status(200).json({
      message: "Student registration successful",
      admissionNumber,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

//reject student application
const rejectStudent = async (req, res) => {
  try {
    const application = await admissionApplication.findById(
      req.params.applicationId,
    );
    if (!application) {
      return res.status(404).json({
        message: "Application not found!",
      });
    }
    application.status = "rejected";
    await application.save();

    res.status(200).json({
      message: "Student application rejected",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

//get students
const getStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const students = await Student.find()
      .populate("user", "loginId")
      .populate("studentClass", "className")
      .skip(skip)
      .limit(limit);
    if (students.length === 0) {
      return res.status(404).json({
        message: "No Students found",
      });
    }
    const total = await Student.countDocuments();
    res.status(200).json({
      message: "List Students",
      total,
      page,
      totalPages: Math.ceil(total / limit),
      students,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

const getStudentById = async (req, res) => {
  try {
    const studentId = req.params.studentId;

    const student = await Student.findById(studentId)
      .select(
        "firstName secondName surname admissionNumber section status email phone",
      )
      .populate("studentClass", "className");

    if (!student) {
      return res.status(404).json({
        message: "Student not found!",
      });
    }

    res.status(200).json({
      message: "Student Details",
      data: student,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    const {
      firstName,
      secondName,
      surname,
      email,
      phone,
      studentClass,
      section,
      status,
    } = req.body;

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student not found!",
      });
    }

    // Find the student's login account
    const user = await User.findOne({
      profileId: student._id.toString(),
      role: "student",
    });

    if (!user) {
      return res.status(404).json({
        message: "Student login account not found!",
      });
    }

    // Check whether another student already uses this email
    const existingStudent = await Student.findOne({
      email: email.trim().toLowerCase(),
      _id: { $ne: studentId },
    });

    if (existingStudent) {
      return res.status(409).json({
        message: "Email already belongs to another student!",
      });
    }

    // Check whether another user account uses this email
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
      profileId: { $ne: student._id.toString() },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already belongs to another user!",
      });
    }

    // Update student information
    student.firstName = firstName;
    student.secondName = secondName;
    student.surname = surname;
    student.email = email.trim().toLowerCase();
    student.phone = phone;
    student.studentClass = studentClass;
    student.section = section;
    student.status = status;

    // Synchronize the student's login account
    user.email = email.trim().toLowerCase();

    await student.save();
    await user.save();

    res.status(200).json({
      message: "Student details updated successfully",
      data: student,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

module.exports = {
  approveStudent,
  getStudents,
  getStudentById,
  rejectStudent,
  updateStudent,
};
