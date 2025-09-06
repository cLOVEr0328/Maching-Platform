const express = require("express");
const {
  saveBasicInfo,
  getBasicInfo,
  getProfileByUserId,
} = require("../../controllers/profileContollers/BasicInfoController");
const {
  authenticateRequest,
} = require("../../middleware/auth-middleware/middleware");
const {
  updateServiceProviderInfo,
} = require("../../middleware/profile-update-middleware/profileUpdateMiddleware");

const router = express.Router();

// Protected routes - require authentication
router.post(
  "/basicInfo",
  authenticateRequest,
  updateServiceProviderInfo,
  saveBasicInfo
);
router.get("/basicInfo/:userId", authenticateRequest, getBasicInfo);
router.post("/get-profile-by-userid", authenticateRequest, getProfileByUserId);

module.exports = router;
