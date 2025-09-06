const express = require("express");
const {
  saveResume,
  getResume,
} = require("../../controllers/profileContollers/ResumeController");
const {
  authenticateRequest,
} = require("../../middleware/auth-middleware/middleware");

const router = express.Router();

// Protected routes - require authentication
router.post("/resume", authenticateRequest, saveResume);
router.get("/resume/:userId", authenticateRequest, getResume);

module.exports = router;
