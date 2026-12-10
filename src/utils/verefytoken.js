import jwt from "jsonwebtoken";

export function verifytoken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}