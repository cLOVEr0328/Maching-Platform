const jwt = require("jsonwebtoken");

function authenticateRequest(request, response, next) {
  try {
    const header = request.headers["authorization"];
    if (!header) {
      return response
        .status(401)
        .json({ error: "Missing Authorization header" });
    }
    const parts = header.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return response
        .status(401)
        .json({ error: "Invalid Authorization header format" });
    }
    const token = parts[1];
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      request.user = { id: payload.sub, email: payload.email };
      return next();
    } catch (error) {
      return response.status(401).json({ error: "Invalid or expired token" });
    }
  } catch (error) {
    console.error("Auth middleware error:", error);
    return response
      .status(500)
      .json({ error: "Internal authentication error" });
  }
}

module.exports = { authenticateRequest };
