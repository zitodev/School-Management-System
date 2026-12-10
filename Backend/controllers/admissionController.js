const AdmissionApplication = require("../models/admission");
const SelectedClass = require("../models/class");
const bcrypt = require("bcryptjs");

//application controller
const application = async (req, res) => {
  try {
    const {
      firstName,
      secondName,
      surname,
      email,
      password,
      confirmPassword,
      phone,
      section,
      classId,
    } = req.body;
    //validate input
    if (
      !firstName ||
      !secondName ||
      !surname ||
      !email ||
      !password ||
      !confirmPassword ||
      !phone ||
      !section ||
      !classId
    ) {
      return res.status(400).json({
        message: "please input all required data",
      });
    }
    //validate password
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "password didn't match",
      });
    }
    //check for depulicate application
    const existingApplication = await AdmissionApplication.findOne({ email });
    if (existingApplication) {
      return res.status(400).json({
        message: "You have already submitted an Apllication",
      });
    }
    //check if class exist
    const isClassMatch = await SelectedClass.findById(classId);
    if (!isClassMatch) {
      return res.status(400).json({
        message: "Class details doesn't exist",
      });
    }
    //hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    //create new application
    const registration = new AdmissionApplication({
      firstName,
      secondName,
      surname,
      email,
      password: hashedPassword,
      phone,
      section,
      selectedClass: classId,
    });
    await registration.save();
    res.status(200).json({
      message: "Application submitted successfully",
      registration,
    });
  } catch (err) {
    return res.status(400).json({
      message: "registration failed",
      result: err.message,
    });
  }
};

//get all admission application
const getApplication = async (req, res) => {
  try {
    //querry the application list
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const applicationList = await AdmissionApplication.find()
      .select(" firstName secondName surname email phone status section")
      .populate("selectedClass", "className")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    if (applicationList.length === 0) {
      return res.status(404).json({
        message: "Application list Empty",
        total: 0,
        totalPage: 0,
        page,
        applicationList: [],
      });
    }
    const total = await AdmissionApplication.countDocuments();
    const totalPage = Math.ceil(total / limit);
    res.status(200).json({
      message: "List Applicants",
      total,
      totalPage,
      page,
      applicationList,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};
module.exports = {
  application,
  getApplication,
};
