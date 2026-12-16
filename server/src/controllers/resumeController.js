import mongoose from "mongoose";
import Resume from "../models/Resume.js";
import analyzeResume from "../utils/atsAnalyzer.js";

const editableFields = [
  "title",
  "personalInfo",
  "experience",
  "education",
  "skills",
  "projects",
];

const getEditableFields = (body) =>
  editableFields.reduce((fields, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      fields[field] = body[field];
    }
    return fields;
  }, {});

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const handleResumeError = (error, res, next) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  return next(error);
};

export const createResume = async (req, res, next) => {
  try {
    const resume = await Resume.create({
      ...getEditableFields(req.body),
      userId: req.user.id,
    });

    return res.status(201).json({ resume });
  } catch (error) {
    return handleResumeError(error, res, next);
  }
};

export const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).sort({
      updatedAt: -1,
    });
    return res.json({ resumes });
  } catch (error) {
    return handleResumeError(error, res, next);
  }
};

export const getResume = async (req, res, next) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid resume ID" });
  }

  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    return res.json({ resume });
  } catch (error) {
    return handleResumeError(error, res, next);
  }
};

export const updateResume = async (req, res, next) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid resume ID" });
  }

  const updates = getEditableFields(req.body);
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      message: "At least one editable resume field is required",
    });
  }

  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    return res.json({ resume });
  } catch (error) {
    return handleResumeError(error, res, next);
  }
};

export const deleteResume = async (req, res, next) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid resume ID" });
  }

  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    return res.json({ message: "Resume deleted" });
  } catch (error) {
    return handleResumeError(error, res, next);
  }
};

export const optimizeResume = async (req, res, next) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid resume ID" });
  }

  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    const analysis = analyzeResume(resume, req.body.jobDescription);
    resume.lastAtsScore = analysis.matchScore;
    await resume.save();

    return res.json(analysis);
  } catch (error) {
    return handleResumeError(error, res, next);
  }
};
