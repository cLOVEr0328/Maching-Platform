const express = require("express");
const router = express.Router();
const {
  authenticateRequest,
} = require("../../middleware/auth-middleware/middleware");
const {
  validateServiceData,
  validateServiceUpdate,
} = require("../../middleware/validation-middleware/serviceValidation");
const {
  createService,
  getUserServices,
  getServiceById,
  updateService,
  deleteService,
  getPublishedServices,
  getServiceDetails,
  getCategories,
} = require("../../controllers/serviceControllers/serviceController");

// Test route to verify routing is working
router.get("/test", (req, res) => {
  res.json({ message: "Service routes are working", timestamp: Date.now() });
});

// Public routes (no authentication required)
router.get("/public", getPublishedServices);
router.get("/categories", getCategories);
router.get("/details/:serviceId", getServiceDetails);

// Protected routes (authentication required)
// Note: Order matters - specific routes must come before parameterized routes
router.post("/", authenticateRequest, validateServiceData, createService);
router.get("/user", authenticateRequest, getUserServices);
router.get("/:serviceId", authenticateRequest, getServiceById);
router.put(
  "/:serviceId",
  authenticateRequest,
  validateServiceUpdate,
  updateService
);
router.delete("/:serviceId", authenticateRequest, deleteService);

module.exports = router;
