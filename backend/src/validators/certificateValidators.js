import { body } from "express-validator";

const types = ["event-participation", "internship", "workshop", "achievement"];

export const createCertificateValidator = [
  body("studentName").trim().notEmpty().withMessage("Student name is required"),
  body("usn").trim().notEmpty().withMessage("USN is required"),
  body("course").trim().notEmpty().withMessage("Course is required"),
  body("eventName").trim().notEmpty().withMessage("Event name is required"),
  body("certificateType").isIn(types).withMessage("Invalid certificate type"),
  body("templateUsed").trim().notEmpty().withMessage("Template is required"),
  body("eventDate").isISO8601().withMessage("Event date must be a valid date"),
  body("studentEmail").optional().isEmail().withMessage("Invalid student email"),
  body("expiryDate")
    .optional()
    .isISO8601()
    .withMessage("Invalid expiry date")
    .custom((value, { req }) => {
      if (!value) return true;
      const expiry = new Date(value);
      const eventDate = new Date(req.body.eventDate);
      if (Number.isNaN(expiry.getTime()) || Number.isNaN(eventDate.getTime())) return true;
      if (expiry < eventDate) {
        throw new Error("Expiry date cannot be earlier than event date");
      }
      return true;
    })
];

export const bulkEmailValidator = [
  body("certificateIds").isArray({ min: 1 }).withMessage("certificateIds array is required"),
  body("certificateIds.*").isString().trim().notEmpty().withMessage("Each certificate ID is required")
];
