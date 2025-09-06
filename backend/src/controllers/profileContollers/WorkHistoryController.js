const Profile = require("../../model/profile/ProfileModel");

const saveWorkHistory = async (req, res) => {
  console.log(req.body);
  try {
    const { userId, experiencedOccupations, companyExperiences } = req.body;

    // Validation
    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    if (
      experiencedOccupations === undefined ||
      companyExperiences === undefined
    ) {
      return res.status(400).json({
        message:
          "Required fields missing: experiencedOccupations, companyExperiences",
      });
    }

    // Find existing profile by userId
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found for this user. Please register first.",
      });
    }

    // Remove id and jobTypes fields from company experiences if they exist
    const cleanCompanyExperiences = companyExperiences.map((item) => {
      const { id, jobTypes, ...cleanItem } = item;
      return cleanItem;
    });

    // Update existing profile with work history data
    profile.experiencedOccupations = experiencedOccupations || [];
    profile.companyExperiences = cleanCompanyExperiences || [];

    console.log(profile);

    await profile.save();

    const responseData = {
      experiencedOccupations: profile.experiencedOccupations || [],
      companyExperiences: profile.companyExperiences || [],
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Save work history error:", error);
    res.status(500).json({ message: "Failed to save work history" });
  }
};

// Get work history
const getWorkHistory = async (req, res) => {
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
      experiencedOccupations: profile.experiencedOccupations || [],
      companyExperiences: profile.companyExperiences || [],
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Get work history error:", error);
    res.status(500).json({ message: "Failed to get work history" });
  }
};

module.exports = {
  saveWorkHistory,
  getWorkHistory,
};
