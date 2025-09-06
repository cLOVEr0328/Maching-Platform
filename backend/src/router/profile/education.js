const express = require("express");
const {
  saveEducation,
  getEducation,
} = require("../../controllers/profileContollers/EducationController");
const {
  authenticateRequest,
} = require("../../middleware/auth-middleware/middleware");

const router = express.Router();

// Protected routes - require authentication
router.post("/education", authenticateRequest, saveEducation);
router.get("/education/:userId", authenticateRequest, getEducation);

module.exports = router;
