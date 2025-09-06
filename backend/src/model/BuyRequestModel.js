const mongoose = require("mongoose");

const FileSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    url: { type: String, required: true },
    size: { type: Number },
    mimeType: { type: String },
  },
  { _id: false }
);

const BuyRequestSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    requestTitle: { type: String, required: true },
    requestIndustry: { type: String },
    requestType: [{ type: String }],
    useWebsites: [{ type: String }],
    requiredPages: [{ type: String }],
    numPage: { type: Number },
    targetAge: { type: String },
    targetGender: { type: String },
    color: { type: String },
    providedBuyer: [{ type: String }],
    requiredSeller: [{ type: String }],
    fileFormat: [{ type: String }],
    requestDetail: { type: String, required: true, maxlength: 3000 },
    requestAttachment: [FileSchema],
    referenceUrl: { type: String },
    budget: { type: Number, required: true, min: 0 },
    proposalDueDate: { type: String },
    deliveryDate: { type: String, required: false },
    status: {
      type: String,
      enum: ["submitted", "review", "accepted", "rejected"],
      default: "submitted",
    },
  },
  { timestamps: true }
);

BuyRequestSchema.index({ buyerId: 1, createdAt: -1 });
BuyRequestSchema.index({ serviceId: 1, createdAt: -1 });

module.exports =
  mongoose.models.BuyRequest || mongoose.model("aggrement", BuyRequestSchema);
