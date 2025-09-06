const path = require("path");
const fs = require("fs");
const BuyRequest = require("../../model/BuyRequestModel");

function isValidUrl(url) {
  try {
    if (!url) return true;
    new URL(url);
    return true;
  } catch (_) {
    return false;
  }
}

exports.createBuyRequest = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const buyerId = req.user?.id;

    if (!buyerId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const body = req.body || {};

    const parseArray = (v) => (Array.isArray(v) ? v : v ? [].concat(v) : []);

    const payload = {
      serviceId,
      buyerId,
      requestTitle: body.requestTitle,
      requestIndustry: body.requestIndustry || "",
      requestType: parseArray(body.requestType),
      useWebsites: parseArray(body.useWebsites),
      requiredPages: parseArray(body.requiredPages),
      numPage: body.numPage ? Number(body.numPage) : undefined,
      targetAge: body.targetAge || "",
      targetGender: body.targetGender || "",
      color: body.color || "",
      providedBuyer: parseArray(body.providedBuyer),
      requiredSeller: parseArray(body.requiredSeller),
      fileFormat: parseArray(body.fileFormat),
      requestDetail: body.requestDetail,
      referenceUrl: body.referenceUrl || "",
      budget: body.budget ? Number(body.budget) : 0,
      proposalDueDate: body.proposalDueDate || "",
      deliveryDate: body.deliveryDate || "",
    };

    if (
      !payload.requestTitle ||
      !payload.requestDetail ||
      payload.budget === undefined
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    if (payload.requestDetail && payload.requestDetail.length > 3000) {
      return res
        .status(400)
        .json({ message: "requestDetail exceeds max length" });
    }
    if (!isValidUrl(payload.referenceUrl)) {
      return res.status(400).json({ message: "referenceUrl is invalid" });
    }

    const files = (req.files || []).map((f) => ({
      filename: f.filename,
      url: `/public/upload/buy-requests/${f.filename}`,
      size: f.size,
      mimeType: f.mimetype,
    }));

    payload.requestAttachment = files;

    const doc = await BuyRequest.create(payload);
    return res
      .status(201)
      .json({ message: "Buy request created", request: doc });
  } catch (error) {
    console.error("createBuyRequest error:", error);
    return res.status(500).json({ message: "Failed to create buy request" });
  }
};

exports.getMyRequests = async (req, res) => {
  try {
    const buyerId = req.user?.id;
    if (!buyerId) return res.status(401).json({ message: "Unauthorized" });
    const list = await BuyRequest.find({ buyerId }).sort({ createdAt: -1 });
    return res.json({ requests: list });
  } catch (error) {
    console.error("getMyRequests error:", error);
    return res.status(500).json({ message: "Failed to get requests" });
  }
};

exports.getRequestsForService = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const list = await BuyRequest.find({ serviceId }).sort({ createdAt: -1 });
    return res.json({ requests: list });
  } catch (error) {
    console.error("getRequestsForService error:", error);
    return res.status(500).json({ message: "Failed to get service requests" });
  }
};
