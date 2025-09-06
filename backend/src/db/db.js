const mongoose = require("mongoose");

let isConnected = false;

async function connectDatabase() {
  if (isConnected) {
    return;
  }

  try {
    // Use local MongoDB for development
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/JCB";

    console.log("🔄 Attempting to connect to MongoDB...");
    console.log("📍 Connection URI:", mongoUri);

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    isConnected = true;
    console.log("✅ Connected to MongoDB successfully");
    console.log("️ Database: JCB");
    console.log("🔗 Connection: " + mongoUri);

    // Initialize database collections and indexes (idempotent)
    await initializeDatabase();

    // Non-writing health verification
    await verifyConnection();
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    console.log("💡 If you don't have MongoDB installed, you can:");
    console.log("   1. Install MongoDB locally");
    console.log("   2. Use MongoDB Atlas (cloud)");
    console.log(
      "   3. Use Docker: docker run -d -p 27017:27017 --name mongodb mongo:latest"
    );
    throw error;
  }
}

async function initializeDatabase() {
  try {
    const db = mongoose.connection.db;

    // Create collections if they don't exist (idempotent)
    const collections = await db.listCollections().toArray();
    const existing = collections.map((c) => c.name);

    const requiredCollections = [
      "users", // for authentication
      "profiles", // for user profiles
      "services", // for services
    ];

    for (const name of requiredCollections) {
      if (!existing.includes(name)) {
        await db.createCollection(name);
        console.log(`✅ Created collection: ${name}`);
      }
    }

    // Create indexes after ensuring collections exist
    await createIndexes();

    console.log("🎯 Database initialization completed");
  } catch (error) {
    console.error("⚠️ Database initialization warning:", error.message);
    // Do not throw to avoid breaking app if init partially fails
  }
}

async function createIndexes() {
  try {
    const db = mongoose.connection.db;

    // Users collection indexes
    await db.collection("users").createIndex({ email: 1 }, { unique: true });

    // Fix duplicate key on username when username is not provided
    // 1) Drop existing non-sparse username index if present
    try {
      const indexes = await db.collection("users").indexes();
      const hasUsernameIndex = indexes.some((idx) => idx.name === "username_1");
      if (hasUsernameIndex) {
        await db.collection("users").dropIndex("username_1");
        console.log("🧹 Dropped existing users.username_1 index");
      }
    } catch (dropErr) {
      // Ignore if it doesn't exist
    }
    // 2) Recreate as sparse unique so only documents with username are indexed
    await db
      .collection("users")
      .createIndex({ username: 1 }, { unique: true, sparse: true });

    // Profiles collection indexes
    await db
      .collection("profiles")
      .createIndex({ userId: 1 }, { unique: true });

    // Services collection indexes
    await db.collection("services").createIndex({ userId: 1 });
    await db.collection("services").createIndex({ category: 1 });
    await db.collection("services").createIndex({ status: 1 });

    console.log("🔍 Database indexes created successfully");
  } catch (error) {
    console.error("⚠️ Index creation warning:", error.message);
  }
}

async function verifyConnection() {
  try {
    await mongoose.connection.db.admin().command({ ping: 1 });
    console.log("🧪 Database ping OK");
  } catch (error) {
    console.error("⚠️ Database ping failed:", error.message);
  }
}

module.exports = {
  connectDatabase,
};
