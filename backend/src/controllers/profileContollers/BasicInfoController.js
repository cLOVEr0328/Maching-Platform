const Profile = require("../../model/profile/ProfileModel");

const saveBasicInfo = async (req, res) => {
  console.log(req.body);
  try {
    const {
      userId,
      avatar,
      firstName,
      lastName,
      displayName,
      gender,
      postalCode,
      address,
      phone,
      language,
      occupation,
      businessArea,
      appealWord,
      selfIntroduction,
    } = req.body;

    // Validation
    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    if (
      !firstName ||
      !lastName ||
      !displayName ||
      !gender ||
      !postalCode ||
      !phone ||
      !address
    ) {
      return res.status(400).json({
        message:
          "Required fields missing: firstName, lastName, displayName, gender, postalCode, phone, address",
      });
    }

    // Find existing profile by userId
    let profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found for this user. Please register first.",
      });
    }

    // Update existing profile directly on document fields
    profile.firstName = firstName;
    profile.lastName = lastName;
    profile.displayName = displayName;
    profile.gender = gender;
    profile.avatar = avatar;
    profile.phone = phone;
    profile.address = address;
    profile.postalCode = postalCode;
    profile.language = language;
    profile.occupation = occupation;
    profile.businessArea = businessArea;
    profile.appealWord = appealWord;
    profile.selfIntroduction = selfIntroduction;

    console.log(profile);

    await profile.save();

    const responseData = {
      avatar: profile.avatar || "default_avatar.png",
      firstName: profile.firstName || "",
      lastName: profile.lastName || "",
      displayName: profile.displayName || "",
      gender: profile.gender || "男性",
      postalCode: profile.postalCode || "",
      address: profile.address || "",
      phone: profile.phone || "",
      language: profile.language || [],
      occupation: profile.occupation || "",
      businessArea: profile.businessArea || [],
      appealWord: profile.appealWord || "",
      selfIntroduction: profile.selfIntroduction || "",
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Save basic info error:", error);
    res.status(500).json({ message: "Failed to save basic info" });
  }
};

// Get basic info
const getBasicInfo = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found for this user",
      });
    }

    // Return data in the format expected by frontend
    const responseData = {
      avatar: profile.avatar || "default_avatar.png",
      firstName: profile.firstName || "",
      lastName: profile.lastName || "",
      displayName: profile.displayName || "",
      gender: profile.gender || "男性",
      postalCode: profile.postalCode || "",
      address: profile.address || "",
      phone: profile.phone || "",
      language: profile.language || [],
      occupation: profile.occupation || "",
      businessArea: profile.businessArea || [],
      appealWord: profile.appealWord || "",
      selfIntroduction: profile.selfIntroduction || "",
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Get basic info error:", error);
    res.status(500).json({ message: "Failed to get basic info" });
  }
};

// Get profile by userId (for service details)
const getProfileByUserId = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    // Return data in LancerProfile format (flat structure)
    const responseData = {
      avatar: profile.avatar || "default_avatar.png",
      firstName: profile.firstName || "",
      lastName: profile.lastName || "",
      displayName: profile.displayName || "",
      gender: profile.gender || "男性",
      postalCode: profile.postalCode || "",
      address: profile.address || "",
      phone: profile.phone || "",
      language: profile.language || [],
      occupation: profile.occupation || "",
      businessArea: profile.businessArea || [],
      appealWord: profile.appealWord || "",
      selfIntroduction: profile.selfIntroduction || "",
      // Work History
      experiencedOccupations: profile.experiencedOccupations || [],
      companyExperiences: profile.companyExperiences || [],
      // Education
      education: profile.education || [],
      // Tools and Languages
      languages: profile.languages || [],
      tools: profile.tools || [],
      // Operating Conditions
      operatingConditions: profile.operatingConditions || [],
      // Resume
      resumeUrl: profile.resumeUrl || "",
      skillSheetUrl: profile.skillSheetUrl || "",
      // Timestamps
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    };

    res.status(200).json({ data: responseData });
  } catch (error) {
    console.error("Get profile by userId error:", error);
    res.status(500).json({ message: "Failed to get profile" });
  }
};

module.exports = {
  saveBasicInfo,
  getBasicInfo,
  getProfileByUserId,
};
