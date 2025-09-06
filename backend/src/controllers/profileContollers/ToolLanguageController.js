const Profile = require("../../model/profile/ProfileModel");

const saveToolLanguage = async (req, res) => {
  console.log(req.body);
  try {
    const { userId, languages, tools } = req.body;

    // Validation
    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    if (languages === undefined || tools === undefined) {
      return res.status(400).json({
        message: "Required fields missing: languages, tools",
      });
    }

    // Find existing profile by userId
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found for this user. Please register first.",
      });
    }

    // Remove id fields from languages and tools if they exist
    const cleanLanguages = languages.map((item) => {
      const { id, ...cleanItem } = item;
      return cleanItem;
    });

    const cleanTools = tools.map((item) => {
      const { id, ...cleanItem } = item;
      return cleanItem;
    });

    // Update existing profile with tool language data
    profile.languages = cleanLanguages || [];
    profile.tools = cleanTools || [];

    console.log(profile);

    await profile.save();

    const responseData = {
      languages: profile.languages || [],
      tools: profile.tools || [],
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Save tool language error:", error);
    res.status(500).json({ message: "Failed to save tool language" });
  }
};

// Get tool language
const getToolLanguage = async (req, res) => {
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
      languages: profile.languages || [],
      tools: profile.tools || [],
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Get tool language error:", error);
    res.status(500).json({ message: "Failed to get tool language" });
  }
};

module.exports = {
  saveToolLanguage,
  getToolLanguage,
};
