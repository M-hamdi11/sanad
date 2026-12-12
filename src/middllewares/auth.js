import { isTokenBlacklisted } from "../config/redisconnection.js";
import { verifytoken } from "../utils/verefytoken.js";

function createAuthError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(createAuthError("authorization token is required", 401));
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return next(createAuthError("authorization token is required", 401));
  }

  let decoded;
  try {
    decoded = verifytoken(token);
  } catch (err) {
    return next(createAuthError("invalid or expired token", 401));
  }

  try {
    const blacklisted = await isTokenBlacklisted(token);
    if (blacklisted) {
      return next(
        createAuthError("token is logged out, please sign in again", 401)
      );
    }

    req.user = decoded;
    req.token = token;
    next();
  } catch (err) {
    next(err);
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
