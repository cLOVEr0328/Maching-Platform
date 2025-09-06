const Service = require("../../model/ServiceModel");
const Profile = require("../../model/profile/ProfileModel");

// Helper function to get userId from token
const getUserIdFromToken = (req) => {
  return req.user.id;
};

// Create a new service
const createService = async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);

    // Extract and validate the service data from request body
    const {
      title,
      subTitle,
      category,
      subCategory,
      description,
      price,
      deliveryTime,
      revisions,
      proposals,
      images,
      status,
      isPublished,
    } = req.body;

    // If creating a draft, only require title and category, and fill safe defaults
    const creatingDraft = status === "draft";

    if (!creatingDraft) {
      // Validate required fields for non-draft
      if (
        !title ||
        !subTitle ||
        !category ||
        !subCategory ||
        !description ||
        !price ||
        !deliveryTime ||
        !revisions ||
        !proposals
      ) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields",
          error: "All required fields must be provided",
        });
      }
    } else {
      if (!title || !category) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields for draft",
          error: "Draft requires title and category",
        });
      }
    }

    // Convert string values to numbers for numeric fields
    const priceNum = parseInt(price);
    const deliveryTimeNum = parseInt(deliveryTime);
    const revisionsNum = parseInt(revisions);
    const proposalsNum = parseInt(proposals);

    // Validate numeric fields (for non-draft). For drafts, we will assign defaults later if missing
    if (
      !creatingDraft &&
      (isNaN(priceNum) || priceNum < 500 || priceNum > 1000000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price",
        error: "Price must be between ¥500 and ¥1,000,000",
      });
    }

    if (
      !creatingDraft &&
      (isNaN(deliveryTimeNum) || deliveryTimeNum < 1 || deliveryTimeNum > 99)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery time",
        error: "Delivery time must be between 1 and 99 days",
      });
    }

    if (
      !creatingDraft &&
      (isNaN(revisionsNum) || revisionsNum < 0 || revisionsNum > 10)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid revisions",
        error: "Revisions must be between 0 and 10",
      });
    }

    if (
      !creatingDraft &&
      (isNaN(proposalsNum) || proposalsNum < 1 || proposalsNum > 20)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid proposals",
        error: "Proposals must be between 1 and 20",
      });
    }

    // Validate status
    const validStatuses = ["active", "inactive", "draft"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
        error: "Status must be active, inactive, or draft",
      });
    }

    // Validate category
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

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
        error: "Category must be one of the valid categories",
      });
    }

    // Create service data object
    const serviceData = creatingDraft
      ? {
          userId,
          title: title.trim(),
          subTitle: (subTitle || "ドラフト").trim(),
          category,
          subCategory: (subCategory || "").trim(),
          description: (description || "ドラフト").trim(),
          price: isNaN(priceNum) ? 500 : priceNum,
          deliveryTime: isNaN(deliveryTimeNum) ? 1 : deliveryTimeNum,
          revisions: isNaN(revisionsNum) ? 0 : revisionsNum,
          proposals: isNaN(proposalsNum) ? 1 : proposalsNum,
          images: Array.isArray(images) ? images : [],
          status: "draft",
          isPublished: false,
        }
      : {
          userId,
          title: title.trim(),
          subTitle: subTitle.trim(),
          category,
          subCategory: subCategory.trim(),
          description: description.trim(),
          price: priceNum,
          deliveryTime: deliveryTimeNum,
          revisions: revisionsNum,
          proposals: proposalsNum,
          images: Array.isArray(images) ? images : [],
          status: status || "draft",
          isPublished: Boolean(isPublished),
        };

    // Create and save the service
    const service = new Service(serviceData);
    await service.save();

    // Manually update provider info after saving
    try {
      await service.updateProviderInfo();
    } catch (error) {
      console.error("Failed to update provider info:", error);
      // Continue even if provider info update fails
    }

    // Populate provider info
    await service.populate("provider", "firstName lastName displayName avatar");

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (error) {
    console.error("Create service error:", error);

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map(
        (err) => err.message
      );
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        error: validationErrors.join(", "),
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Service already exists",
        error: "A service with this title already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create service",
      error: error.message,
    });
  }
};

// Get all services for the authenticated user
const getUserServices = async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);
    const { status, isPublished, page = 1, limit = 10 } = req.query;

    const filters = {
      status: status || undefined,
      isPublished:
        isPublished !== undefined ? isPublished === "true" : undefined,
      page: parseInt(page),
      limit: parseInt(limit),
    };

    const result = await Service.getServicesByUserId(userId, filters);

    res.status(200).json({
      success: true,
      message: "Services retrieved successfully",
      data: result.services,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get user services error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve services",
      error: error.message,
    });
  }
};

// Get a specific service by ID
const getServiceById = async (req, res) => {
  try {
    const { serviceId } = req.params;

    // Validate serviceId parameter
    if (!serviceId) {
      return res.status(400).json({
        success: false,
        message: "Service ID is required",
      });
    }

    const userId = getUserIdFromToken(req);

    const service = await Service.findOne({
      _id: serviceId,
      userId,
    }).populate("provider", "firstName lastName displayName avatar");

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service retrieved successfully",
      data: service,
    });
  } catch (error) {
    console.error("Get service by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve service",
      error: error.message,
    });
  }
};

// Update a service
const updateService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    // Validate serviceId parameter
    if (!serviceId) {
      return res.status(400).json({
        success: false,
        message: "Service ID is required",
      });
    }

    const userId = getUserIdFromToken(req);

    // Extract the update data from request body
    const {
      title,
      subTitle,
      category,
      subCategory,
      description,
      price,
      deliveryTime,
      revisions,
      proposals,
      images,
      status,
      isPublished,
    } = req.body;

    // Build update object with only provided fields
    const updateData = {};

    if (title !== undefined) {
      updateData.title = title.trim();
    }
    if (subTitle !== undefined) {
      updateData.subTitle = subTitle.trim();
    }
    if (category !== undefined) {
      updateData.category = category;
    }
    if (subCategory !== undefined) {
      updateData.subCategory = subCategory.trim();
    }
    if (description !== undefined) {
      updateData.description = description.trim();
    }
    if (price !== undefined) {
      const priceNum = parseInt(price);
      if (isNaN(priceNum) || priceNum < 500 || priceNum > 1000000) {
        return res.status(400).json({
          success: false,
          message: "Invalid price",
          error: "Price must be between ¥500 and ¥1,000,000",
        });
      }
      updateData.price = priceNum;
    }
    if (deliveryTime !== undefined) {
      const deliveryTimeNum = parseInt(deliveryTime);
      if (
        isNaN(deliveryTimeNum) ||
        deliveryTimeNum < 1 ||
        deliveryTimeNum > 99
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid delivery time",
          error: "Delivery time must be between 1 and 99 days",
        });
      }
      updateData.deliveryTime = deliveryTimeNum;
    }
    if (revisions !== undefined) {
      const revisionsNum = parseInt(revisions);
      if (isNaN(revisionsNum) || revisionsNum < 0 || revisionsNum > 10) {
        return res.status(400).json({
          success: false,
          message: "Invalid revisions",
          error: "Revisions must be between 0 and 10",
        });
      }
      updateData.revisions = revisionsNum;
    }
    if (proposals !== undefined) {
      const proposalsNum = parseInt(proposals);
      if (isNaN(proposalsNum) || proposalsNum < 1 || proposalsNum > 20) {
        return res.status(400).json({
          success: false,
          message: "Invalid proposals",
          error: "Proposals must be between 1 and 20",
        });
      }
      updateData.proposals = proposalsNum;
    }
    if (images !== undefined) {
      updateData.images = Array.isArray(images) ? images : [];
    }
    if (status !== undefined) {
      const validStatuses = ["active", "inactive", "draft"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
          error: "Status must be active, inactive, or draft",
        });
      }
      updateData.status = status;
    }
    if (isPublished !== undefined) {
      updateData.isPublished = Boolean(isPublished);
    }

    // Validate category if provided
    if (category !== undefined) {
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

      if (!validCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category",
          error: "Category must be one of the valid categories",
        });
      }
    }

    // Find and update the service
    const service = await Service.findOneAndUpdate(
      { _id: serviceId, userId },
      updateData,
      { new: true, runValidators: true }
    ).populate("provider", "firstName lastName displayName avatar");

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: service,
    });
  } catch (error) {
    console.error("Update service error:", error);

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map(
        (err) => err.message
      );
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        error: validationErrors.join(", "),
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update service",
      error: error.message,
    });
  }
};

// Delete a service
const deleteService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    // Validate serviceId parameter
    if (!serviceId) {
      return res.status(400).json({
        success: false,
        message: "Service ID is required",
      });
    }

    const userId = getUserIdFromToken(req);

    const service = await Service.findOneAndDelete({
      _id: serviceId,
      userId,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    console.error("Delete service error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete service",
      error: error.message,
    });
  }
};

// Get published services (public endpoint)
const getPublishedServices = async (req, res) => {
  try {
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
    } = req.query;

    const filters = {
      category: category || undefined,
      subCategory: subCategory || undefined,
      minPrice: minPrice ? parseInt(minPrice) : undefined,
      maxPrice: maxPrice ? parseInt(maxPrice) : undefined,
      minRating: minRating ? parseFloat(minRating) : undefined,
      searchQuery: searchQuery || undefined,
      sortBy,
      sortOrder,
      page: parseInt(page),
      limit: parseInt(limit),
    };

    const result = await Service.getPublishedServices(filters);

    res.status(200).json({
      success: true,
      message: "Published services retrieved successfully",
      data: result.services,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get published services error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve published services",
      error: error.message,
    });
  }
};

// Get service details by service ID (public endpoint)
const getServiceDetails = async (req, res) => {
  try {
    const { serviceId } = req.params;

    // Validate serviceId parameter
    if (!serviceId) {
      return res.status(400).json({
        success: false,
        message: "Service ID is required",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isPublished: true,
      status: "active",
    }).populate("provider", "firstName lastName displayName avatar");

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service details retrieved successfully",
      data: service,
    });
  } catch (error) {
    console.error("Get service details error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve service details",
      error: error.message,
    });
  }
};

// Get categories and subcategories (public endpoint)
const getCategories = async (req, res) => {
  try {
    const categories = [
      {
        category: { value: "it-programming", label: "IT・プログラミング" },
        subCategories: [
          {
            value: "programming-software",
            label: "プログラミング・ソフトウェア",
          },
          { value: "system-development", label: "システム開発" },
          {
            value: "web-application-development",
            label: "Webアプリケーション開発",
          },
          { value: "it-support", label: "ITサポート" },
          {
            value: "maintenance-operation-management",
            label: "保守・運用・管理",
          },
          {
            value: "hardware-design-development",
            label: "ハードウェア設計・開発",
          },
          {
            value: "others-it-programming",
            label: "その他（IT・プログラミング）",
          },
          { value: "programming-lessons", label: "プログラミングレッスン" },
          { value: "job-automation-efficiency", label: "業務自動化・効率化" },
          { value: "mobile-app-development", label: "モバイルアプリ開発" },
          {
            value: "mac-windows-application-development",
            label: "Mac/Windowsアプリケーション開発",
          },
          {
            value: "server-infrastructure-development",
            label: "サーバー・インフラ開発",
          },
          { value: "game-vr-development", label: "ゲーム・VR開発" },
          {
            value: "qa-testing-code-review",
            label: "QA・テスト・コードレビュー",
          },
          { value: "ai-machine-learning", label: "AI・機械学習" },
        ],
      },
      {
        category: { value: "design", label: "デザイン" },
        subCategories: [
          { value: "logo-design", label: "ロゴデザイン" },
          { value: "web-design", label: "Webデザイン" },
          { value: "ui-ux-design", label: "UI/UXデザイン" },
          { value: "graphic-design", label: "グラフィックデザイン" },
          { value: "illustration", label: "イラスト" },
          { value: "print-design", label: "印刷デザイン" },
          { value: "branding", label: "ブランディング" },
          { value: "packaging-design", label: "パッケージデザイン" },
        ],
      },
      {
        category: { value: "writing-translation", label: "ライティング・翻訳" },
        subCategories: [
          { value: "content-writing", label: "コンテンツライティング" },
          { value: "copywriting", label: "コピーライティング" },
          { value: "technical-writing", label: "技術文書作成" },
          { value: "creative-writing", label: "クリエイティブライティング" },
          { value: "japanese-english", label: "日本語 ↔ 英語" },
          { value: "chinese-english", label: "中国語 ↔ 英語" },
          { value: "japanese-chinese", label: "日本語 ↔ 中国語" },
          { value: "other-languages", label: "その他の言語" },
        ],
      },
      {
        category: {
          value: "digital-marketing",
          label: "デジタルマーケティング",
        },
        subCategories: [
          {
            value: "social-media-marketing",
            label: "ソーシャルメディアマーケティング",
          },
          { value: "seo", label: "SEO" },
          { value: "email-marketing", label: "メールマーケティング" },
          { value: "content-marketing", label: "コンテンツマーケティング" },
          { value: "ppc-advertising", label: "PPC広告" },
          {
            value: "influencer-marketing",
            label: "インフルエンサーマーケティング",
          },
        ],
      },
      {
        category: { value: "website-production", label: "Webサイト制作" },
        subCategories: [
          { value: "landing-page", label: "ランディングページ" },
          { value: "corporate-website", label: "コーポレートサイト" },
          { value: "e-commerce", label: "ECサイト" },
          { value: "blog", label: "ブログ" },
          { value: "portfolio", label: "ポートフォリオ" },
          { value: "web-app", label: "Webアプリケーション" },
        ],
      },
      {
        category: {
          value: "video-animation-photography",
          label: "動画・アニメーション・写真",
        },
        subCategories: [
          { value: "video-editing", label: "動画編集" },
          { value: "animation", label: "アニメーション" },
          { value: "photography", label: "写真" },
          { value: "motion-graphics", label: "モーショングラフィックス" },
          { value: "video-production", label: "動画制作" },
          { value: "3d-animation", label: "3Dアニメーション" },
        ],
      },
      {
        category: {
          value: "illustration-modeling-manga",
          label: "イラスト・モデリング・漫画",
        },
        subCategories: [
          { value: "character-design", label: "キャラクターデザイン" },
          { value: "manga-illustration", label: "漫画イラスト" },
          { value: "3d-modeling", label: "3Dモデリング" },
          { value: "concept-art", label: "コンセプトアート" },
          { value: "digital-art", label: "デジタルアート" },
          { value: "traditional-art", label: "伝統芸術" },
        ],
      },
      {
        category: { value: "music-narration", label: "音楽・ナレーション" },
        subCategories: [
          { value: "music-composition", label: "音楽作曲" },
          { value: "music-arrangement", label: "音楽編曲" },
          { value: "voice-acting", label: "声優" },
          { value: "narration", label: "ナレーション" },
          { value: "sound-design", label: "サウンドデザイン" },
          { value: "audio-editing", label: "音声編集" },
        ],
      },
      {
        category: {
          value: "business-agency-assistant",
          label: "ビジネス・代理・アシスタント",
        },
        subCategories: [
          { value: "business-plan", label: "ビジネスプラン" },
          { value: "financial-analysis", label: "財務分析" },
          { value: "market-research", label: "市場調査" },
          { value: "virtual-assistant", label: "バーチャルアシスタント" },
          { value: "data-entry", label: "データ入力" },
          { value: "project-management", label: "プロジェクト管理" },
        ],
      },
      {
        category: {
          value: "casual-counselling",
          label: "カジュアルカウンセリング",
        },
        subCategories: [
          { value: "love-consultation", label: "恋愛相談" },
          { value: "life-advice", label: "人生相談" },
          { value: "relationship-counselling", label: "人間関係相談" },
          { value: "career-advice", label: "キャリア相談" },
          { value: "stress-management", label: "ストレス管理" },
          { value: "personal-development", label: "自己啓発" },
        ],
      },
      {
        category: { value: "ai", label: "AI" },
        subCategories: [
          { value: "ai-development", label: "AI開発" },
          { value: "machine-learning", label: "機械学習" },
          { value: "ai-integration", label: "AI統合" },
          { value: "chatbot-development", label: "チャットボット開発" },
          { value: "ai-consulting", label: "AIコンサルティング" },
          { value: "data-analysis", label: "データ分析" },
        ],
      },
    ];

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      data: categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve categories",
      error: error.message,
    });
  }
};

// Update provider info for all services of a user
const updateProviderInfoForUser = async (userId) => {
  try {
    const services = await Service.find({ userId });
    const profile = await Profile.findOne({ userId });

    if (profile) {
      const providerName =
        profile.displayName || `${profile.firstName} ${profile.lastName}`;
      const providerAvatar = profile.avatar || "";

      await Service.updateMany(
        { userId },
        {
          providerName,
          providerAvatar,
        }
      );
    }
  } catch (error) {
    console.error("Update provider info error:", error);
  }
};

module.exports = {
  createService,
  getUserServices,
  getServiceById,
  updateService,
  deleteService,
  getPublishedServices,
  getServiceDetails,
  getCategories,
  updateProviderInfoForUser,
};
