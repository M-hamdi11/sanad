import crypto from "crypto";
import bcrypt from "bcrypt";

const KEY = Buffer.from(process.env.ENCRYPTION_SECRET, "hex");

export function encryption(text) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", KEY, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

export function decryption(cipherText) {
  const [ivHex, authTagHex, encrypted] = cipherText.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-gcm", KEY, iv);
  decipher.setAuthTag(authTag);
  let plaintext = decipher.update(encrypted, "hex", "utf8");
  plaintext += decipher.final("utf8");
  return plaintext;
}

export function hashLookup(text) {
  return crypto.createHmac("sha256", KEY).update(String(text).trim()).digest("hex");
}

export async function hashing(password) {
  const saltround = 10;
  const hashed = await bcrypt.hash(password, saltround);
  return hashed;
}

export async function comparepass(password, hashedstored) {
  return await bcrypt.compare(password, hashedstored);
}