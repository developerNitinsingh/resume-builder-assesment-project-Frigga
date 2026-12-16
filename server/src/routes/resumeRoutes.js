import { Router } from "express";
import { body } from "express-validator";
import {
  createResume,
  deleteResume,
  getResume,
  getResumes,
  optimizeResume,
  updateResume,
} from "../controllers/resumeController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = Router();

router.use(authMiddleware);

const validateResumeBody = () =>
  body()
    .custom(
      (value) =>
        value !== null && typeof value === "object" && !Array.isArray(value)
    )
    .withMessage("Resume data must be an object");

router.post(
  "/",
  validateResumeBody(),
  validateRequest,
  createResume
);
router.get("/", getResumes);
router.get("/:id", getResume);
router.put(
  "/:id",
  validateResumeBody(),
  validateRequest,
  updateResume
);
router.delete("/:id", deleteResume);
router.post(
  "/:id/optimize",
  body("jobDescription")
    .isString()
    .withMessage("Job description must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Job description is required"),
  validateRequest,
  optimizeResume
);

export default router;
