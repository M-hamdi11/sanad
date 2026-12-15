import { clientRepo } from "./clientrebo.js";
import {
  comparepass,
  decryption,
  encryption,
  hashLookup,
  hashing,
} from "../../common/security.js";
import { createHttpError } from "../../utils/httperror.js";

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

function formatClientProfile(clientDoc) {
  const client =
    typeof clientDoc.toObject === "function"
      ? clientDoc.toObject()
      : { ...clientDoc };
  delete client.password;
  delete client.phoneHash;
  client.phone = safeDecryptPhone(client.phone);
  return client;
}

async function findClientByIdOrFail(clientId, selectFields = "") {
  const client = await clientRepo.findById(clientId, selectFields);
  if (!client) {
    throw createHttpError("client not found", 404);
  }
  return client;
}

export async function getClientProfileService(clientId) {
  const client = await findClientByIdOrFail(clientId);
  return { client: formatClientProfile(client) };
}

export async function updateClientProfileService(clientId, body) {
  const allowedFields = ["name", "profileImage"];

  const updates = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  if (body.phone !== undefined) {
    const phoneHash = hashLookup(body.phone);
    const existingPhone = await clientRepo.findPhoneConflict(clientId, {
      phoneHash,
      phone: body.phone,
    });
    if (existingPhone) {
      throw createHttpError("phone already in use", 409);
    }
    updates.phone = encryption(body.phone);
    updates.phoneHash = phoneHash;
  }

  const updated = await clientRepo.updateProfile(clientId, updates);

  if (!updated) {
    throw createHttpError("client not found", 404);
  }

  return { client: formatClientProfile(updated) };
}

export async function changeClientPasswordService(clientId, body) {
  const client = await findClientByIdOrFail(clientId, "+password");

  const isCurrentValid = await comparepass(
    body.currentPassword,
    client.password
  );
  if (!isCurrentValid) {
    throw createHttpError("current password is incorrect", 401);
  }

  client.password = await hashing(body.newPassword);
  await client.save();

  return { message: "password updated successfully" };
}

export async function updateClientLocationService(clientId, body) {
  const client = await findClientByIdOrFail(clientId);

  client.location = {
    type: "Point",
    coordinates: body.coordinates,
  };
  await client.save();

  return { location: client.location };
}

function formatAdminClient(clientDoc) {
  const client =
    typeof clientDoc.toObject === "function"
      ? clientDoc.toObject()
      : { ...clientDoc };

  return {
    _id: client._id,
    name: client.name,
    email: client.email,
    phone: safeDecryptPhone(client.phone),
    profileImage: client.profileImage || "",
    status: client.status,
    createdAt: client.createdAt,
  };
}

export async function getAdminClientsService(query = {}) {
  const filter = {};
  if (query.status) {
    filter.status = query.status;
  }
  const clients = await clientRepo.findAllForAdmin(filter);
  return { clients: clients.map(formatAdminClient) };
}

export async function updateClientStatusService(clientId, body) {
  await findClientByIdOrFail(clientId);

  const updated = await clientRepo.update(
    clientId,
    { status: body.status },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw createHttpError("client not found", 404);
  }

  return {
    client: {
      _id: updated._id,
      status: updated.status,
    },
  };
}