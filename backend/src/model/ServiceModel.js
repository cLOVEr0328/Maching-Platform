const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
      index: true,
    },
    providerName: {
      type: String,
      trim: true,
      default: "",
    },
    providerAvatar: {
      type: String,
      trim: true,
      default: "",
    },
    title: {
      type: String,
      trim: true,
      required: true,
      maxlength: 50,
    },
    subTitle: {
      type: String,
      trim: true,
      required: true,
      maxlength: 100,
    },
    category: {
      type: String,
      required: true,
    },
    subCategory: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      required: true,
      maxlength: 1000,
    },
    price: {
      type: Number,
      required: true,
      min: 500,
      max: 1000000,
    },
    deliveryTime: {
      type: Number,
      required: true,
      min: 1,
      max: 99,
    },
    revisions: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },
    proposals: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["active", "inactive", "draft"],
      default: "draft",
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    reviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
serviceSchema.index({ userId: 1, status: 1 });
serviceSchema.index({ category: 1, subCategory: 1 });
serviceSchema.index({ isPublished: 1, status: 1 });
serviceSchema.index({ price: 1 });
serviceSchema.index({ rating: 1 });
serviceSchema.index({ createdAt: -1 });
serviceSchema.index({ deliveryTime: 1 });

// Virtual for provider info (populated from user profile)
serviceSchema.virtual("provider", {
  ref: "profiles",
  localField: "userId",
  foreignField: "userId",
  justOne: true,
});

// Ensure virtuals are serialized
serviceSchema.set("toJSON", { virtuals: true });
serviceSchema.set("toObject", { virtuals: true });

// Static method to get published services with filters
serviceSchema.statics.getPublishedServices = async function (filters = {}) {
  const {
    category,
    subCategory,
    minPrice,
    maxPrice,
    minRating,
    searchQuery,
    sortBy = "createdAt",
    sortOrder = "desc",
    page = 1,
    limit = 10,
  } = filters;

  // Build query for published and active services
  const query = {
    isPublished: true,
    status: "active",
  };

  // Add filters
  if (category) query.category = category;
  if (subCategory) query.subCategory = subCategory;
  if (minPrice !== undefined) query.price = { $gte: minPrice };
  if (maxPrice !== undefined) {
    if (query.price) {
      query.price.$lte = maxPrice;
    } else {
      query.price = { $lte: maxPrice };
    }
  }
  if (minRating !== undefined) query.rating = { $gte: minRating };

  // Add search query
  if (searchQuery) {
    query.$or = [
      { title: { $regex: searchQuery, $options: "i" } },
      { subTitle: { $regex: searchQuery, $options: "i" } },
      { description: { $regex: searchQuery, $options: "i" } },
    ];
  }

  // Build sort object
  const sort = {};
  sort[sortBy] = sortOrder === "asc" ? 1 : -1;

  // Calculate skip value for pagination
  const skip = (page - 1) * limit;

  // Execute query with pagination
  const [services, total] = await Promise.all([
    this.find(query)
      .populate("provider", "firstName lastName displayName avatar")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(query),
  ]);

  // Calculate pagination info
  const totalPages = Math.ceil(total / limit);

  return {
    services,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
    },
  };
};

// Static method to get services by user ID
serviceSchema.statics.getServicesByUserId = async function (
  userId,
  filters = {}
) {
  const { status, isPublished, page = 1, limit = 10 } = filters;

  const query = { userId };

  if (status) query.status = status;
  if (isPublished !== undefined) query.isPublished = isPublished;

  const skip = (page - 1) * limit;

  const [services, total] = await Promise.all([
    this.find(query)
      .populate("provider", "firstName lastName displayName avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    services,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
    },
  };
};

// Instance method to update provider info
serviceSchema.methods.updateProviderInfo = async function () {
  try {
    // Get the Profile model from mongoose
    const Profile = mongoose.model("profiles");
    const profile = await Profile.findOne({ userId: this.userId });

    if (profile) {
      this.providerName =
        profile.displayName || `${profile.firstName} ${profile.lastName}`;
      this.providerAvatar = profile.avatar || "";
      await this.save();
    }
  } catch (error) {
    console.error("Error updating provider info:", error);
    // Continue without updating provider info
  }
};

const Service = mongoose.model("Service", serviceSchema);

module.exports = Service;
