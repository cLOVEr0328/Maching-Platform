const mongoose = require("mongoose");

// Job with years schema
const jobWithYearsSchema = new mongoose.Schema({
  job: {
    type: String,
    trim: true,
    default: "",
  },
  years: {
    type: String,
    trim: true,
    default: "",
  },
});

// Work experience schema
const workExperienceSchema = new mongoose.Schema({
  isFreelancer: {
    type: Boolean,
    default: false,
  },
  department: {
    type: String,
    trim: true,
    default: "",
  },
  startYear: {
    type: String,
    trim: true,
    default: "",
  },
  startMonth: {
    type: String,
    trim: true,
    default: "",
  },
  endYear: {
    type: String,
    trim: true,
    default: "",
  },
  endMonth: {
    type: String,
    trim: true,
    default: "",
  },
  isOngoing: {
    type: Boolean,
    default: false,
  },
  position: {
    type: String,
    trim: true,
    default: "",
  },
  description: {
    type: String,
    trim: true,
    default: "",
  },
});

// Education schema
const educationSchema = new mongoose.Schema({
  institution: {
    type: String,
    trim: true,
    default: "",
  },
  degree: {
    type: String,
    trim: true,
    default: "",
  },
  field: {
    type: String,
    trim: true,
    default: "",
  },
  startDate: {
    type: String,
    trim: true,
    default: "",
  },
  endDate: {
    type: String,
    trim: true,
    default: "",
  },
  description: {
    type: String,
    trim: true,
    default: "",
  },
});

// Skill item schema
const skillItemSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    default: "",
  },
  level: {
    type: String,
    default: "初級",
  },
  years: {
    type: String,
    trim: true,
    default: "",
  },
  notes: {
    type: String,
    trim: true,
    default: "",
  },
});

// Integrated Profile Schema - Matching LancerProfile interface
const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      index: true,
      required: true,
      unique: true,
    },
    // Basic Info Fields (flat structure)
    avatar: {
      type: String,
      default: "default_avatar.png",
    },
    firstName: {
      type: String,
      trim: true,
      maxlength: 10,
      require: true,
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: 10,
      require: true,
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: 20,
      require: true,
    },
    gender: {
      type: String,
      enum: ["男性", "女性", "その他"],
      default: "男性",
      require: true,
    },
    postalCode: {
      type: String,
      trim: true,
      require: true,
    },
    address: {
      type: String,
      trim: true,
      require: true,
    },
    phone: {
      type: String,
      trim: true,
      require: true,
    },
    language: {
      type: Array,
      default: [],
    },
    occupation: {
      type: String,
      trim: true,
    },
    businessArea: {
      type: Array,
      default: [],
    },
    appealWord: {
      type: String,
    },
    selfIntroduction: {
      type: String,
    },
    // Work History Fields (flat structure)
    experiencedOccupations: {
      type: [jobWithYearsSchema],
      default: [],
    },
    companyExperiences: {
      type: [workExperienceSchema],
      default: [],
    },
    // Education Fields (flat structure)
    education: {
      type: [educationSchema],
      default: [],
    },
    // Tools and Languages Fields (flat structure)
    languages: {
      type: [skillItemSchema],
      default: [],
    },
    tools: {
      type: [skillItemSchema],
      default: [],
    },
    // Operating Conditions Fields (array structure)
    operatingConditions: {
      type: [
        {
          workingDaysPerWeek: {
            type: Number,
            default: 0,
          },
          dailyOperatingHours: {
            type: Number,
            default: 0,
          },
          operatingCost: {
            hourlyRate: {
              type: Number,
              default: null,
            },
            monthlyPrice: {
              type: Number,
              default: null,
            },
          },
          operatingHoursPreference: {
            type: [String],
            default: [],
          },
          workplacePreference: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
    // Resume Fields (array structure)
    resume: {
      type: [
        {
          resumeUrl: {
            type: String,
            default: "",
          },
          skillSheetUrl: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Profile = mongoose.model("profiles", profileSchema);

module.exports = Profile;
