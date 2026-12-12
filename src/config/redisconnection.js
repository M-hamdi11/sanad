import crypto from "crypto";
import { createClient } from "redis";

export const redisClient = createClient({
  url: process.env.REDIS_URL,
});

redisClient.on("error", (err) => {
  console.error("redis error:", err.message);
});

export async function redisconnect() {
  try {
    if (!process.env.REDIS_URL) {
      throw new Error("REDIS_URL is not configured");
    }
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
    console.log("redis connected successfully");
  } catch (err) {
    console.error("redis connection failed:", err.message);
  }
}

async function ensureRedisReady() {
  if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is not configured");
  }
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
}

export function hashToken(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

export async function setCacheValue(key, value, ttlSeconds) {
  await ensureRedisReady();
  return redisClient.set(key, value, { EX: ttlSeconds });
}

export async function getCacheValue(key) {
  await ensureRedisReady();
  return redisClient.get(key);
}

export async function deleteCacheValue(key) {
  await ensureRedisReady();
  return redisClient.del(key);
}

export async function blacklistToken(token, ttlSeconds) {
  const key = `blacklist:${hashToken(token)}`;
  return setCacheValue(key, "1", ttlSeconds);
}

export async function isTokenBlacklisted(token) {
  const key = `blacklist:${hashToken(token)}`;
  const value = await getCacheValue(key);
  return Boolean(value);
}
