const Profile = require("../../model/profile/ProfileModel");

const saveEducation = async (req, res) => {
  console.log(req.body);
  try {
    const { userId, education } = req.body;

    // Validation
    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    if (education === undefined) {
      return res.status(400).json({
        message: "Required field missing: education",
      });
    }

    // Find existing profile by userId
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found for this user. Please register first.",
      });
    }

    // Remove id fields from education items if they exist
    const cleanEducation = education.map((item) => {
      const { id, ...cleanItem } = item;
      return cleanItem;
    });

    // Update existing profile with education data
    profile.education = cleanEducation || [];

    console.log(profile);

    await profile.save();

    const responseData = {
      education: profile.education || [],
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Save education error:", error);
    res.status(500).json({ message: "Failed to save education" });
  }
};

// Get education
const getEducation = async (req, res) => {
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
      education: profile.education || [],
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Get education error:", error);
    res.status(500).json({ message: "Failed to get education" });
  }
};

module.exports = {
  saveEducation,
  getEducation,
};
