// Service validation middleware
const validateServiceData = (req, res, next) => {
  try {
    const errors = [];

    // Required fields validation
    if (!req.body.title || req.body.title.trim().length === 0) {
      errors.push("Title is required");
    } else if (req.body.title.length > 50) {
      errors.push("Title must be 50 characters or less");
    }

    if (!req.body.subTitle || req.body.subTitle.trim().length === 0) {
      errors.push("Subtitle is required");
    } else if (req.body.subTitle.length > 100) {
      errors.push("Subtitle must be 100 characters or less");
    }

    if (!req.body.category) {
      errors.push("Category is required");
    }

    if (!req.body.subCategory) {
      errors.push("Subcategory is required");
    }

    if (!req.body.description || req.body.description.trim().length === 0) {
      errors.push("Description is required");
    } else if (req.body.description.length > 1000) {
      errors.push("Description must be 1000 characters or less");
    }

    // Price validation (frontend sends as string)
    if (!req.body.price || req.body.price.toString().trim().length === 0) {
      errors.push("Price is required");
    } else {
      const price = parseInt(req.body.price);
      if (isNaN(price)) {
        errors.push("Price must be a number");
      } else if (price < 500 || price > 1000000) {
        errors.push("Price must be between ¥500 and ¥1,000,000");
      }
    }

    // Delivery time validation (frontend sends as string)
    if (
      !req.body.deliveryTime ||
      req.body.deliveryTime.toString().trim().length === 0
    ) {
      errors.push("Delivery time is required");
    } else {
      const deliveryTime = parseInt(req.body.deliveryTime);
      if (isNaN(deliveryTime)) {
        errors.push("Delivery time must be a number");
      } else if (deliveryTime < 1 || deliveryTime > 99) {
        errors.push("Delivery time must be between 1 and 99 days");
      }
    }

    // Revisions validation (frontend sends as string)
    if (
      !req.body.revisions ||
      req.body.revisions.toString().trim().length === 0
    ) {
      errors.push("Revisions is required");
    } else {
      const revisions = parseInt(req.body.revisions);
      if (isNaN(revisions)) {
        errors.push("Revisions must be a number");
      } else if (revisions < 0 || revisions > 10) {
        errors.push("Revisions must be between 0 and 10");
      }
    }

    // Proposals validation (frontend sends as string)
    if (
      !req.body.proposals ||
      req.body.proposals.toString().trim().length === 0
    ) {
      errors.push("Proposals is required");
    } else {
      const proposals = parseInt(req.body.proposals);
      if (isNaN(proposals)) {
        errors.push("Proposals must be a number");
      } else if (proposals < 1 || proposals > 20) {
        errors.push("Proposals must be between 1 and 20");
      }
    }

    // Status validation
    if (
      req.body.status &&
      !["active", "inactive", "draft"].includes(req.body.status)
    ) {
      errors.push("Status must be active, inactive, or draft");
    }

    // Category validation
    const validCategories = [
      "it-programming",
      "design",
      "writing-translation",
      "digital-marketing",
      "website-production",
      "video-animation-photography",
      "illustration-modeling-manga",
      "music-narration",
      "business-agency-assistant",
      "casual-counselling",
      "ai",
    ];

    if (req.body.category && !validCategories.includes(req.body.category)) {
      errors.push("Invalid category");
    }

    // Images validation (optional, but must be array if provided)
    if (req.body.images !== undefined && !Array.isArray(req.body.images)) {
      errors.push("Images must be an array");
    }

    // isPublished validation (optional, but must be boolean if provided)
    if (
      req.body.isPublished !== undefined &&
      typeof req.body.isPublished !== "boolean"
    ) {
      errors.push("isPublished must be a boolean");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    next();
  } catch (error) {
    console.error("Validation middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Validation error",
      error: "Internal validation error",
    });
  }
};

// Partial validation for updates
const validateServiceUpdate = (req, res, next) => {
  try {
    const errors = [];

    // Title validation
    if (req.body.title !== undefined) {
      if (req.body.title.trim().length === 0) {
        errors.push("Title cannot be empty");
      } else if (req.body.title.length > 50) {
        errors.push("Title must be 50 characters or less");
      }
    }

    // Subtitle validation
    if (req.body.subTitle !== undefined) {
      if (req.body.subTitle.trim().length === 0) {
        errors.push("Subtitle cannot be empty");
      } else if (req.body.subTitle.length > 100) {
        errors.push("Subtitle must be 100 characters or less");
      }
    }

    // Description validation
    if (req.body.description !== undefined) {
      if (req.body.description.trim().length === 0) {
        errors.push("Description cannot be empty");
      } else if (req.body.description.length > 1000) {
        errors.push("Description must be 1000 characters or less");
      }
    }

    // Price validation (frontend sends as string)
    if (req.body.price !== undefined) {
      if (req.body.price.toString().trim().length === 0) {
        errors.push("Price cannot be empty");
      } else {
        const price = parseInt(req.body.price);
        if (isNaN(price)) {
          errors.push("Price must be a number");
        } else if (price < 500 || price > 1000000) {
          errors.push("Price must be between ¥500 and ¥1,000,000");
        }
      }
    }

    // Delivery time validation (frontend sends as string)
    if (req.body.deliveryTime !== undefined) {
      if (req.body.deliveryTime.toString().trim().length === 0) {
        errors.push("Delivery time cannot be empty");
      } else {
        const deliveryTime = parseInt(req.body.deliveryTime);
        if (isNaN(deliveryTime)) {
          errors.push("Delivery time must be a number");
        } else if (deliveryTime < 1 || deliveryTime > 99) {
          errors.push("Delivery time must be between 1 and 99 days");
        }
      }
    }

    // Revisions validation (frontend sends as string)
    if (req.body.revisions !== undefined) {
      if (req.body.revisions.toString().trim().length === 0) {
        errors.push("Revisions cannot be empty");
      } else {
        const revisions = parseInt(req.body.revisions);
        if (isNaN(revisions)) {
          errors.push("Revisions must be a number");
        } else if (revisions < 0 || revisions > 10) {
          errors.push("Revisions must be between 0 and 10");
        }
      }
    }

    // Proposals validation (frontend sends as string)
    if (req.body.proposals !== undefined) {
      if (req.body.proposals.toString().trim().length === 0) {
        errors.push("Proposals cannot be empty");
      } else {
        const proposals = parseInt(req.body.proposals);
        if (isNaN(proposals)) {
          errors.push("Proposals must be a number");
        } else if (proposals < 1 || proposals > 20) {
          errors.push("Proposals must be between 1 and 20");
        }
      }
    }

    // Status validation
    if (
      req.body.status !== undefined &&
      !["active", "inactive", "draft"].includes(req.body.status)
    ) {
      errors.push("Status must be active, inactive, or draft");
    }

    // Category validation
    if (req.body.category !== undefined) {
      const validCategories = [
        "it-programming",
        "design",
        "writing-translation",
        "digital-marketing",
        "website-production",
        "video-animation-photography",
        "illustration-modeling-manga",
        "music-narration",
        "business-agency-assistant",
        "casual-counselling",
        "ai",
      ];

      if (!validCategories.includes(req.body.category)) {
        errors.push("Invalid category");
      }
    }

    // Images validation (optional, but must be array if provided)
    if (req.body.images !== undefined && !Array.isArray(req.body.images)) {
      errors.push("Images must be an array");
    }

    // isPublished validation (optional, but must be boolean if provided)
    if (
      req.body.isPublished !== undefined &&
      typeof req.body.isPublished !== "boolean"
    ) {
      errors.push("isPublished must be a boolean");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    next();
  } catch (error) {
    console.error("Validation middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Validation error",
      error: "Internal validation error",
    });
  }
};

module.exports = {
  validateServiceData,
  validateServiceUpdate,
};
