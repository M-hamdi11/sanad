import crypto from "crypto";
import { providerRebo } from "../../providers/providerrebo.js";
import {
    comparepass,
    encryption,
    hashLookup,
    hashing,
} from "../../../common/security.js";
import {
    blacklistToken,
    deleteCacheValue,
    getCacheValue,
    hashToken,
    setCacheValue,
} from "../../../config/redisconnection.js";
import { generatetoken } from "../../../utils/generatetoken.js";
import { createHttpError } from "../../../utils/httperror.js";

const RESET_OTP_TTL_SECONDS = 10 * 60;
const DEFAULT_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

function getResetOtpKey(email) {
    return `reset_otp:provider:${email}`;
}

function isSameHash(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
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

export async function logoutService(token, user) {
    const nowSeconds = Math.floor(Date.now() / 1000);
    const ttlSeconds = user ?.exp ?
        Math.max(user.exp - nowSeconds, 1) :
        DEFAULT_TOKEN_TTL_SECONDS;

    await blacklistToken(token, ttlSeconds);
    return { message: "logged out successfully" };
}

export async function forgotPasswordService(body) {
    const email = String(body.email).toLowerCase().trim();
    const provider = await providerRebo.findOne({ email });

    if (!provider) {
        throw createHttpError("account not found", 404);
    }
    if (provider.status === "suspended") {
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

export async function resetPasswordService(body) {
    const email = String(body.email).toLowerCase().trim();
    const otpKey = getResetOtpKey(email);
    const storedOtpHash = await getCacheValue(otpKey);

    if (!isSameHash(hashToken(body.otp), storedOtpHash)) {
        throw createHttpError("invalid or expired reset code", 400);
    }

    const provider = await providerRebo.findOne({ email });
    if (!provider) {
        throw createHttpError("account not found", 404);
    }

    const hashedPassword = await hashing(body.newPassword);
    await providerRebo.update(provider._id, { password: hashedPassword });
    await deleteCacheValue(otpKey);

    return { message: "password reset successfully" };
}

function sha256Buffer(value) {
    return crypto.createHash("sha256").update(String(value)).digest();
}

export async function adminSignInService(body) {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
        throw createHttpError("admin login is not configured", 503);
    }

    const email = String(body ?.email || "").toLowerCase().trim();
    const password = String(body ?.password || "");

    const emailMatches = crypto.timingSafeEqual(
        sha256Buffer(email),
        sha256Buffer(String(adminEmail).toLowerCase().trim())
    );
    const passwordMatches = crypto.timingSafeEqual(
        sha256Buffer(password),
        sha256Buffer(adminPassword)
    );

    if (!emailMatches || !passwordMatches) {
        throw createHttpError("invalid email or password", 401);
    }

    const token = generatetoken({ id: "admin", role: "admin" });
    return { token };
}