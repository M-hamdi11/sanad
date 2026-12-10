import { verifytoken } from "../utils/verefytoken.js";

function createAuthError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(createAuthError("authorization token is required", 401));
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return next(createAuthError("authorization token is required", 401));
    }

    const decoded = verifytoken(token);
    req.user = decoded;
    next();
  } catch (err) {
    next(createAuthError("invalid or expired token", 401));
  }
}

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(createAuthError("forbidden: insufficient permissions", 403));
    }
    next();
  };
}
