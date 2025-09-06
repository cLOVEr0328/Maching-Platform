const {
  updateProviderInfoForUser,
} = require("../../controllers/serviceControllers/serviceController");

// Middleware to update service provider info when profile is updated
const updateServiceProviderInfo = async (req, res, next) => {
  try {
    // Store the original send method
    const originalSend = res.send;

    // Override the send method to intercept the response
    res.send = function (data) {
      // Restore the original send method
      res.send = originalSend;

      // Parse the response data
      let responseData;
      try {
        responseData = typeof data === "string" ? JSON.parse(data) : data;
      } catch (e) {
        responseData = data;
      }

      // If the profile update was successful, update service provider info
      if (responseData && responseData.success && req.user && req.user.id) {
        // Update provider info asynchronously (don't wait for it)
        updateProviderInfoForUser(req.user.id).catch((error) => {
          console.error("Failed to update service provider info:", error);
        });
      }

      // Call the original send method
      return originalSend.call(this, data);
    };

    next();
  } catch (error) {
    console.error("Profile update middleware error:", error);
    next();
  }
};

module.exports = {
  updateServiceProviderInfo,
};
