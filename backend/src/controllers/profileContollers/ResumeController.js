const Profile = require("../../model/profile/ProfileModel");

const saveResume = async (req, res) => {
  console.log(req.body);
  try {
    const { userId, resume, skillSheet } = req.body;

    // Validation
    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    // Find existing profile by userId
    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found for this user. Please register first.",
      });
    }

    // Update existing profile with resume data
    // The resume field is an array, so we need to handle it properly
    if (!profile.resume || profile.resume.length === 0) {
      profile.resume = [
        {
          resumeUrl: resume || "",
          skillSheetUrl: skillSheet || "",
        },
      ];
    } else {
      // Update the first resume entry
      profile.resume[0] = {
        resumeUrl: resume || "",
        skillSheetUrl: skillSheet || "",
      };
    }

    console.log(profile);

    await profile.save();

    const responseData = {
      resume: profile.resume[0]?.resumeUrl || "",
      skillSheet: profile.resume[0]?.skillSheetUrl || "",
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Save resume error:", error);
    res.status(500).json({ message: "Failed to save resume" });
  }
};

// Get resume
const getResume = async (req, res) => {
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
    // Extract resume and skillSheet from the first resume entry
    const resumeData =
      profile.resume && profile.resume.length > 0 ? profile.resume[0] : {};
    const responseData = {
      resume: resumeData.resumeUrl || "",
      skillSheet: resumeData.skillSheetUrl || "",
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Get resume error:", error);
    res.status(500).json({ message: "Failed to get resume" });
  }
};

module.exports = {
  saveResume,
  getResume,
};
