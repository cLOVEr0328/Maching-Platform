const Profile = require("../../model/profile/ProfileModel");

const saveOperatingConditions = async (req, res) => {
  console.log(req.body);
  try {
    const { userId, operatingConditions } = req.body;

    // Validation
    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    if (operatingConditions === undefined) {
      return res.status(400).json({
        message: "Required field missing: operatingConditions",
      });
    }

    // Find existing profile by userId
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found for this user. Please register first.",
      });
    }

    // Remove id fields from operating conditions if they exist
    const cleanOperatingConditions = operatingConditions.map((item) => {
      const { id, ...cleanItem } = item;
      return cleanItem;
    });

    // Update existing profile with operating conditions data
    profile.operatingConditions = cleanOperatingConditions || [];

    console.log(profile);

    await profile.save();

    const responseData = {
      operatingConditions: profile.operatingConditions || [],
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Save operating conditions error:", error);
    res.status(500).json({ message: "Failed to save operating conditions" });
  }
};

// Get operating conditions
const getOperatingConditions = async (req, res) => {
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
      operatingConditions: profile.operatingConditions || [],
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Get operating conditions error:", error);
    res.status(500).json({ message: "Failed to get operating conditions" });
  }
};

module.exports = {
  saveOperatingConditions,
  getOperatingConditions,
};
