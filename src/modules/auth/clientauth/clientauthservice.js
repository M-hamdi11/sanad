import crypto from "crypto";
import { clientRepo } from "../../client/clientrebo.js";
import {
  comparepass,
  encryption,
  hashLookup,
  hashing,
} from "../../../common/security.js";
import {
  deleteCacheValue,
  getCacheValue,
  hashToken,
  setCacheValue,
} from "../../../config/redisconnection.js";
import { generatetoken } from "../../../utils/generatetoken.js";
import { createHttpError } from "../../../utils/httperror.js";

const RESET_OTP_TTL_SECONDS = 10 * 60;

function getResetOtpKey(email) {
  return `reset_otp:client:${email}`;
}

function isSameHash(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export async function clientSignUpService(body) {
  const { name, email, password, phone, profileImage, location } = body;

  const phoneHash = hashLookup(phone);
  const clientExist = await clientRepo.findByEmailOrPhone({
    email,
    phoneHash,
    phone,
  });
  if (clientExist) {
    throw createHttpError("client already exist", 409);
  }

  const encryptedPhone = encryption(phone);
  const hashedPassword = await hashing(password);

  const client = await clientRepo.create({
    name,
    email,
    password: hashedPassword,
    phone: encryptedPhone,
    phoneHash,
    profileImage,
    location,
    role: "client",
  });

  const token = generatetoken({ id: client._id, role: "client" });

  return { token };
}

export async function clientSignInService(body) {
  const { email, password } = body || {};

  if (!email || !password) {
    throw createHttpError("email and password are required", 400);
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const client = await clientRepo.findByEmailWithPassword(normalizedEmail);

  if (!client) {
    throw createHttpError("invalid email or password", 401);
  }

  const isPasswordValid = await comparepass(String(password), client.password);
  if (!isPasswordValid) {
    throw createHttpError("invalid email or password", 401);
  }

  if (client.status === "suspended") {
    throw createHttpError("account is suspended", 403);
  }

  const token = generatetoken({
    id: client._id,
    role: client.role || "client",
  });

  return { token, status: client.status };
}

export async function clientForgotPasswordService(body) {
  const email = String(body.email).toLowerCase().trim();
  const client = await clientRepo.findOne({ email });

  if (!client) {
    throw createHttpError("account not found", 404);
  }
  if (client.status === "suspended") {
    throw createHttpError("account is suspended", 403);
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  await setCacheValue(
    getResetOtpKey(email),
    hashToken(otp),
    RESET_OTP_TTL_SECONDS
  );

  return {
    message: "reset code sent",
    ...(process.env.NODE_ENV !== "production" && { otp }),
  };
}

export async function clientResetPasswordService(body) {
  const email = String(body.email).toLowerCase().trim();
  const otpKey = getResetOtpKey(email);
  const storedOtpHash = await getCacheValue(otpKey);

  if (!isSameHash(hashToken(body.otp), storedOtpHash)) {
    throw createHttpError("invalid or expired reset code", 400);
  }

  const client = await clientRepo.findOne({ email });
  if (!client) {
    throw createHttpError("account not found", 404);
  }

  const hashedPassword = await hashing(body.newPassword);
  await clientRepo.update(client._id, { password: hashedPassword });
  await deleteCacheValue(otpKey);

  return { message: "password reset successfully" };
}
