import jwt from "jsonwebtoken";

const userAuth = async (req, res, next) => {
  try {
    // ✅ Get token from either `token` header or `Authorization: Bearer <token>`
    let token = req.headers.token || req.headers.authorization?.split(" ")[1];

    console.log('🔐 Auth check - token present:', !!token, 'headers:', Object.keys(req.headers));

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not Authorized. Login Again",
      });
    }

    // ✅ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Ensure req.body exists
    if (!req.body) req.body = {};

    // ✅ Attach userId to request
    if (decoded?.id) {
      req.body.userId = decoded.id;
      req.userId = decoded.id;
      next();
    } else {
      return res.status(401).json({
        success: false,
        message: "Invalid token: Missing user ID",
      });
    }
  } catch (error) {
    console.error("JWT Error:", error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export default userAuth;
