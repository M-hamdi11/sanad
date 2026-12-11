import mongoose from "mongoose";
import { providerRebo } from "./providerrebo.js";
import {
  comparepass,
  decryption,
  encryption,
  hashLookup,
  hashing,
} from "../../common/security.js";
import { generatetoken } from "../../utils/generatetoken.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function safeDecryptPhone(phone) {
  if (!phone || typeof phone !== "string") return phone;
  const parts = phone.split(":");
  if (parts.length !== 3) return phone;
  try {
    return decryption(phone);
  } catch {
    return phone;
  }
}

function formatProviderProfile(providerDoc) {
  const provider =
    typeof providerDoc.toObject === "function"
      ? providerDoc.toObject()
      : { ...providerDoc };
  delete provider.password;
  delete provider.phoneHash;
  provider.phone = safeDecryptPhone(provider.phone);
  return provider;
}

async function findProviderByIdOrFail(providerId, selectFields = "") {
  const provider = await providerRebo.findById(providerId, selectFields);
  if (!provider) {
    throw createHttpError("provider not found", 404);
  }
  return provider;
}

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

  const isPasswordValid = await comparepass(String(password), provider.password);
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

export async function getProviderProfileService(providerId) {
  const provider = await findProviderByIdOrFail(
    providerId,
    "+nationalId +nationalIdImage"
  );
  return { provider: formatProviderProfile(provider) };
}

export async function updateProviderProfileService(providerId, body) {
  const allowedFields = [
    "name",
    "profileImage",
    "category",
    "bio",
    "experienceYears",
    "pricePerHour",
    "workImages",
    "nationalId",
    "nationalIdImage",
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  if (body.phone !== undefined) {
    const phoneHash = hashLookup(body.phone);
    const existingPhone = await providerRebo.findPhoneConflict(providerId, {
      phoneHash,
      phone: body.phone,
    });
    if (existingPhone) {
      throw createHttpError("phone already in use", 409);
    }
    updates.phone = encryption(body.phone);
    updates.phoneHash = phoneHash;
  }

  const updated = await providerRebo.updateProfile(providerId, updates);

  if (!updated) {
    throw createHttpError("provider not found", 404);
  }

  return { provider: formatProviderProfile(updated) };
}

export async function changeProviderPasswordService(providerId, body) {
  const provider = await findProviderByIdOrFail(providerId, "+password");

  const isCurrentValid = await comparepass(
    body.currentPassword,
    provider.password
  );
  if (!isCurrentValid) {
    throw createHttpError("current password is incorrect", 401);
  }

  provider.password = await hashing(body.newPassword);
  await provider.save();

  return { message: "password updated successfully" };
}

export async function updateProviderAvailabilityService(providerId, body) {
  const provider = await findProviderByIdOrFail(providerId);

  if (body.isAvailable && provider.status !== "approved") {
    throw createHttpError(
      "provider account must be approved before going available",
      403
    );
  }

  provider.isAvailable = body.isAvailable;
  await provider.save();

  return { isAvailable: provider.isAvailable };
}

export async function updateProviderLocationService(providerId, body) {
  const provider = await findProviderByIdOrFail(providerId);

  provider.location = {
    type: "Point",
    coordinates: body.coordinates,
  };
  await provider.save();

  return { location: provider.location };
}

const SORT_MAP = {
  rating: { ratingAverage: -1, ratingCount: -1 },
  price_asc: { pricePerHour: 1 },
  price_desc: { pricePerHour: -1 },
  newest: { createdAt: -1 },
};

export async function getProvidersService(query = {}) {
  const {
    category,
    isAvailable,
    minPrice,
    maxPrice,
    lat,
    lng,
    maxDistance,
    sortBy,
    page = 1,
    limit = 10,
  } = query;

  const matchFilter = { status: "approved" };
  if (category) {
    matchFilter.category = new mongoose.Types.ObjectId(category);
  }
  if (isAvailable !== undefined) {
    matchFilter.isAvailable = isAvailable === "true";
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    matchFilter.pricePerHour = {
      ...(minPrice !== undefined && { $gte: minPrice }),
      ...(maxPrice !== undefined && { $lte: maxPrice }),
    };
  }

  const skip = (page - 1) * limit;

  const { providers, total } =
    lat !== undefined && lng !== undefined
      ? await providerRebo.findApprovedNear({
          matchFilter,
          lng,
          lat,
          maxDistance,
          sortStage:
            sortBy && sortBy !== "distance" ? SORT_MAP[sortBy] : undefined,
          skip,
          limit,
        })
      : await providerRebo.findApprovedPublic(matchFilter, {
          sortStage: SORT_MAP[sortBy] || SORT_MAP.newest,
          skip,
          limit,
        });

  return {
    providers,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getPublicProviderByIdService(providerId) {
  const provider = await providerRebo.findApprovedPublicById(providerId);

  if (!provider) {
    throw createHttpError("provider not found", 404);
  }

  return { provider };
}
