const Schoolclass = require("../models/class");
const Subject = require("../models/subject");

//class controller
const createClass = async (req, res) => {
  try {
    const { className, section } = req.body;
    //validate input
    if (!className || !section) {
      return res.status(400).json({
        message: "Please input required data",
      });
    }
    //check if class has already be created
    const existingClass = await Schoolclass.findOne({ className });
    if (existingClass) {
      return res.status(400).json({
        message: "Class already exist",
      });
    }
    //create new class
    const newClass = new Schoolclass({
      className,
      section,
    });
    await newClass.save();
    res.status(200).json({
      message: "Class created successfully",
      newClass,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

//get class list
const getClassList = async (req, res) => {
  try {
    //querry class list
    const classList = await Schoolclass.find()
      .select("className section status")
      .lean();
    res.status(200).json({
      message: "List of classes",
      classList,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};
module.exports = {
  createClass,
  getClassList,
};
