const express = require("express");
const {
  saveOperatingConditions,
  getOperatingConditions,
} = require("../../controllers/profileContollers/OperatingConditionsController");
const {
  authenticateRequest,
} = require("../../middleware/auth-middleware/middleware");

const router = express.Router();

// Protected routes - require authentication
router.post("/operating", authenticateRequest, saveOperatingConditions);
router.get("/operating/:userId", authenticateRequest, getOperatingConditions);

module.exports = router;
