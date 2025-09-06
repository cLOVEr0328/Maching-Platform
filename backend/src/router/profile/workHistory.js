const express = require("express");
const {
  saveWorkHistory,
  getWorkHistory,
} = require("../../controllers/profileContollers/WorkHistoryController");
const {
  authenticateRequest,
} = require("../../middleware/auth-middleware/middleware");

const router = express.Router();

// Protected routes - require authentication
router.post("/experience", authenticateRequest, saveWorkHistory);
router.get("/experience/:userId", authenticateRequest, getWorkHistory);

module.exports = router;
