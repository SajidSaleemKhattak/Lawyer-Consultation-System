const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Lawyer = require("../models/Lawyer");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Try to resolve principal from either User or Lawyer collections
      let principal = await User.findById(decoded.id).select("-password");
      if (!principal) {
        principal = await Lawyer.findById(decoded.id).select("-password");
      }

      if (!principal) {
        return res
          .status(401)
          .json({ message: "Not authorized, user not found" });
      }

      req.user = {
        ...principal.toObject(),
        role: decoded.role || principal.role,
        _id: principal._id,
      };

      return next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: "Not authorized, token invalid" });
    }
  }

  return res.status(401).json({ message: "Not authorized, no token" });
};

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: insufficient role" });
    }
    return next();
  };
};

module.exports = { protect, authorize };
