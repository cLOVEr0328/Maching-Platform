require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
const http = require("http");
const mongoose = require("mongoose");
const path = require("path");
const { configureSocketIo } = require("./socket/socket");
const { connectDatabase } = require("./db/db");
const multer = require("multer");
const fs = require("fs");

// Import models to register them with Mongoose
require("./model/profile/ProfileModel");
require("./model/ServiceModel");
require("./model/BuyRequestModel");

const authRoutes = require("./router/auth/auth");
const basicInfoRoutes = require("./router/profile/basicInfo");
const workHistoryRoutes = require("./router/profile/workHistory");
const educationRoutes = require("./router/profile/education");
const operatingConditionsRoutes = require("./router/profile/operatingConditions");
const resumeRoutes = require("./router/profile/resume");
const toolLanguageRoutes = require("./router/profile/toolLanguage");
const serviceRoutes = require("./router/services/serviceRoutes");
const buyRequestRoutes = require("./router/services/buyRequestRoutes");

const app = express();

app.use(cors("*"));
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

// Static serving for uploaded assets
app.use("/public", express.static(path.join(__dirname, "..", "public")));

app.get("/api/test", (request, response) => {
  return response.json({ status: "ok", time: Date.now() });
});

// Enhanced health check endpoint with detailed database info
app.get("/api/health", async (request, response) => {
  try {
    const dbStatus =
      mongoose.connection.readyState === 1 ? "connected" : "disconnected";
    const dbName = mongoose.connection.name || "JCB";

    // Get database statistics
    let dbStats = null;
    let collections = [];

    if (dbStatus === "connected") {
      try {
        const db = mongoose.connection.db;
        dbStats = await db.stats();
        collections = await db.listCollections().toArray();
      } catch (error) {
        console.log("Could not get database stats:", error.message);
      }
    }

    return response.json({
      status: "ok",
      database: {
        status: dbStatus,
        name: dbName,
        collections: collections.map((col) => col.name),
        dataSize: dbStats ? dbStats.dataSize : null,
        storageSize: dbStats ? dbStats.storageSize : null,
        indexes: dbStats ? dbStats.indexes : null,
      },
      server: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        nodeVersion: process.version,
      },
      time: Date.now(),
    });
  } catch (error) {
    return response.status(500).json({
      status: "error",
      message: "Health check failed",
      error: error.message,
    });
  }
});

// Auth routes
app.use("/api/auth", authRoutes);

// Profile routes
app.use("/api/profile", basicInfoRoutes);
app.use("/api/profile", workHistoryRoutes);
app.use("/api/profile", educationRoutes);
app.use("/api/profile", operatingConditionsRoutes);
app.use("/api/profile", resumeRoutes);
app.use("/api/profile", toolLanguageRoutes);

// Service routes
app.use("/api/services", serviceRoutes);
app.use("/api/services", buyRequestRoutes);

// File upload setup (avatar)
// Ensure upload directory exists: backend/public/upload/avatar
const uploadDir = path.join(__dirname, "..", "public", "upload", "avatar");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Resume upload setup
const resumeUploadDir = path.join(
  __dirname,
  "..",
  "public",
  "upload",
  "resume"
);
if (!fs.existsSync(resumeUploadDir)) {
  fs.mkdirSync(resumeUploadDir, { recursive: true });
}

// Service images upload setup
const serviceImagesUploadDir = path.join(
  __dirname,
  "..",
  "public",
  "upload",
  "service-images"
);
if (!fs.existsSync(serviceImagesUploadDir)) {
  fs.mkdirSync(serviceImagesUploadDir, { recursive: true });
}

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const originalName = file.originalname || "avatar";
    const ext = path.extname(originalName);
    cb(null, `avatar-${uniqueSuffix}${ext || ""}`);
  },
});

const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, resumeUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const originalName = file.originalname || "resume";
    const ext = path.extname(originalName);
    cb(null, `resume-${uniqueSuffix}${ext || ""}`);
  },
});

const serviceImagesStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, serviceImagesUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const originalName = file.originalname || "service-image";
    const ext = path.extname(originalName);
    cb(null, `service-image-${uniqueSuffix}${ext || ""}`);
  },
});

const uploadAvatar = multer({ storage: avatarStorage });
const uploadResume = multer({ storage: resumeStorage });
const uploadServiceImages = multer({ storage: serviceImagesStorage });

const handleAvatarUpload = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const urlPath = `/public/upload/avatar/${req.file.filename}`;
    return res.status(200).json({ url: urlPath, filename: req.file.filename });
  } catch (error) {
    console.error("Avatar upload error:", error);
    return res.status(500).json({ message: "Failed to upload avatar" });
  }
};

const handleResumeUpload = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const urlPath = `/public/upload/resume/${req.file.filename}`;
    return res.status(200).json({ url: urlPath, filename: req.file.filename });
  } catch (error) {
    console.error("Resume upload error:", error);
    return res.status(500).json({ message: "Failed to upload resume" });
  }
};

const handleServiceImagesUpload = (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    const files = req.files.map((file) => ({
      url: `/public/upload/service-images/${file.filename}`,
      filename: file.filename,
    }));

    return res.status(200).json({
      files,
      message: "Service images uploaded successfully",
    });
  } catch (error) {
    console.error("Service images upload error:", error);
    return res.status(500).json({ message: "Failed to upload service images" });
  }
};

// Support both /api/upload/avatar and /upload/avatar
app.post(
  "/api/upload/avatar",
  uploadAvatar.single("avatar"),
  handleAvatarUpload
);
app.post("/upload/avatar", uploadAvatar.single("avatar"), handleAvatarUpload);

// Resume upload endpoint
app.post(
  "/api/profile/resume/upload",
  uploadResume.single("file"),
  handleResumeUpload
);

// Service images upload endpoint
app.post(
  "/api/upload/service-images",
  uploadServiceImages.array("images", 10), // Allow up to 10 images
  handleServiceImagesUpload
);

// Static serving for frontend (must be after API routes)
app.use(express.static(path.join(__dirname, "../../frontend/dist")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../../frontend/dist/index.html"));
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(",") || "*",
    methods: ["GET", "POST"],
  },
});

configureSocketIo(io);

const port = Number(process.env.PORT || 4000);

// Connect to MongoDB before starting server
connectDatabase()
  .then(() => {
    server.listen(port, () => {
      console.log(`API listening on http://192.168.137.84:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });
