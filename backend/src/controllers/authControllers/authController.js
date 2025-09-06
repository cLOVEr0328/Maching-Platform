const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const auth = require("../../model/authModel");
const Profile = require("../../model/profile/ProfileModel");

// Register controller function
const register = async (req, res) => {
  console.log("req.body:", req.body);

  // Check if req.body exists
  if (!req.body) {
    return res.status(400).json({ error: "Request body is required" });
  }

  try {
    const { email, password, role } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: "Password must be at least 8 characters long" });
    }

    // Check if user already exists
    const existingUser = await auth.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ error: "Email already in use" });
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user (optional username derived from email prefix)
    const emailPrefix = email.split("@")[0] || undefined;
    const user = new auth({
      email: email.toLowerCase(),
      password: passwordHash,
      role,
      username: emailPrefix,
    });

    await user.save();

    // Create profile entry for the new user
    try {
      const profile = new Profile({
        userId: user._id,
        // Set default values for required fields
        firstName: "",
        lastName: "",
        displayName: "",
        gender: "男性",
        postalCode: "",
        phone: "",
        address: "",
        postalCode: "",
        occupation: "",
        businessArea: [],
        gender: "男性",
        nationality: "",
        appealWord: "",
        selfIntroduction: "",
        // Initialize empty arrays for other sections
        experiencedOccupations: [],
        companyExperiences: [],
        education: [],
        operatingConditions: [],
        resume: [],
        languages: [],
        tools: [],
      });

      await profile.save();
      console.log(`Profile created for user: ${user._id}`);
    } catch (profileError) {
      console.error("Error creating profile:", profileError);
      // If profile creation fails, we should still return success for user creation
      // The profile can be created later when the user first accesses their profile
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        sub: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Return user data and token (matching login response format)
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    if (error.code === 11000) {
      return res.status(409).json({ error: "Email already in use" });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Login controller function
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find user by email
    const user = await auth.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        sub: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Login failed" });
  }
};

module.exports = {
  register,
  login,
};
