const Subject = require("../models/subject");
const Class = require("../models/class");

//subject controller
const createSubject = async (req, res) => {
  try {
    const { subjectName, subjectCode, academicSession, classId } = req.body;
    //validate input
    if (!subjectName || !subjectCode || !academicSession || !classId) {
      return res.status(400).json({
        message: "Please input all required data",
      });
    }
    //check if class exist
    const isClassMatch = await Class.findById(classId);
    if (!isClassMatch) {
      return res.status(400).json({
        message: "Class details doesn't exist",
      });
    }
    //check if subject already exist
    const existingSubject = await Subject.findOne({ subjectCode });
    if (existingSubject) {
      return res.status(400).json({
        message: "Subject already exist",
      });
    }
    //create new subject
    const subject = new Subject({
      subjectName,
      subjectCode,
      academicSession,
      classId,
    });
    await subject.save();
    res.status(200).json({
      message: "Subject created successfully",
      subject,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

//get all subjects
const getSubjects = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const subjects = await Subject.find()
      .populate("classId", "className section ")
      .skip(skip)
      .limit(limit);
    if (!subjects) {
      return res.status(404).json({
        message: "No subject found",
      });
    }
    const total = await Subject.countDocuments();
    res.status(200).json({
      message: "List of subjects",
      total,
      page,
      totalPages: Math.ceil(total / limit),
      subjects,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

//get subject by id
const getSubject = async (req, res) => {
  try {
    const subjectId = req.params.subjectId;
    const singleSubject = await Subject.findById(subjectId).populate(
      "classId",
      "className section",
    );
    if (!singleSubject) {
      return res.status(404).json({
        message: "No subject found",
      });
    }
    res.status(200).json({
      message: "A subject details",
      singleSubject,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};
module.exports = {
  createSubject,
  getSubjects,
  getSubject,
};
