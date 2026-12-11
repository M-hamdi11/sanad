import { providerRebo } from "../providers/providerrebo.js";
import {
  comparepass,
  encryption,
  hashLookup,
  hashing,
} from "../../common/security.js";
import { generatetoken } from "../../utils/generatetoken.js";
import { createHttpError } from "../../utils/httperror.js";

export async function providerSignUpService(body) {
  const {
    name,
    email,
    password,
    phone,
    profileImage,
    category,
    bio,
    experienceYears,
    pricePerHour,
    workImages,
    nationalId,
    nationalIdImage,
    location,
  } = body;

  const phoneHash = hashLookup(phone);
  const providerexist = await providerRebo.findByEmailOrPhone({
    email,
    phoneHash,
    phone,
  });
  if (providerexist) {
    throw createHttpError("provider already exist", 409);
  }

  const encryptedPhone = encryption(phone);
  const hashedPassword = await hashing(password);

  const provider = await providerRebo.create({
    name,
    email,
    password: hashedPassword,
    phone: encryptedPhone,
    phoneHash,
    profileImage,
    category,
    bio,
    experienceYears,
    pricePerHour,
    workImages,
    nationalId,
    nationalIdImage,
    location,
    role: "provider",
  });

  const token = generatetoken({ id: provider._id, role: "provider" });

  return { token };
}

export async function providerSignInService(body) {
  const { email, password } = body || {};

  if (!email || !password) {
    throw createHttpError("email and password are required", 400);
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const provider = await providerRebo.findByEmailWithPassword(normalizedEmail);

  if (!provider) {
    throw createHttpError("invalid email or password", 401);
  }

  const isPasswordValid = await comparepass(
    String(password),
    provider.password
  );
  if (!isPasswordValid) {
    throw createHttpError("invalid email or password", 401);
  }

  if (provider.status === "suspended") {
    throw createHttpError("account is suspended", 403);
  }

  const token = generatetoken({
    id: provider._id,
    role: provider.role || "provider",
  });

  return { token, status: provider.status };
}

export function getAuthSessionService(user) {
  return {
    user: {
      id: user.id,
      role: user.role,
    },
  };
}
