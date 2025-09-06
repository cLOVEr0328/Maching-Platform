const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {
  authenticateRequest,
} = require("../../middleware/auth-middleware/middleware");
const {
  createBuyRequest,
  getMyRequests,
  getRequestsForService,
} = require("../../controllers/serviceControllers/buyRequestController");

const router = express.Router();

// Ensure buy-request upload directory exists
const buyReqUploadDir = path.join(
  __dirname,
  "..",
  "..",
  "..",
  "public",
  "upload",
  "buy-requests"
);
if (!fs.existsSync(buyReqUploadDir)) {
  fs.mkdirSync(buyReqUploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, buyReqUploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname || "file");
    cb(null, `buyreq-${unique}${ext || ""}`);
  },
});

const upload = multer({ storage });

// Create buy request with attachments
router.post(
  "/:serviceId/requests",
  authenticateRequest,
  upload.array("requestAttachment", 10),
  createBuyRequest
);

// Get current user's requests
router.get("/requests/mine", authenticateRequest, getMyRequests);

// Get requests for a service (can add auth/role checks later)
router.get("/:serviceId/requests", authenticateRequest, getRequestsForService);

module.exports = router;
