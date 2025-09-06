const express = require("express");
const {
  saveToolLanguage,
  getToolLanguage,
} = require("../../controllers/profileContollers/ToolLanguageController");
const {
  authenticateRequest,
} = require("../../middleware/auth-middleware/middleware");

const router = express.Router();

// Protected routes - require authentication
router.post("/toolLanguage", authenticateRequest, saveToolLanguage);
router.get("/toolLanguage/:userId", authenticateRequest, getToolLanguage);

module.exports = router;
