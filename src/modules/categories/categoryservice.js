import { categoryRebo } from "./categoryrebo.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function createCategoryService(body) {
  const existing = await categoryRebo.findByName(body.name);
  if (existing) {
    throw createHttpError("category already exists", 409);
  }

  const category = await categoryRebo.create(body);
  return { category };
}

export async function getCategoriesService(query = {}) {
  const { isEmergency, isActive, search } = query;
  const filter = {};

  if (isEmergency !== undefined) {
    filter.isEmergency = isEmergency === "true";
  }
  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }
  if (search) {
    filter.name = { $regex: escapeRegex(search), $options: "i" };
  }

  const categories = await categoryRebo.findAllFiltered(filter);
  return { categories };
}

export async function getCategoryByIdService(categoryId) {
  const category = await categoryRebo.findById(categoryId);
  if (!category) {
    throw createHttpError("category not found", 404);
  }
  return { category };
}

export async function updateCategoryService(categoryId, body) {
  const allowedFields = [
    "name",
    "description",
    "icon",
    "isEmergency",
    "isActive",
  ];
  const updates = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  if (updates.name !== undefined) {
    const conflict = await categoryRebo.findNameConflict(
      categoryId,
      updates.name
    );
    if (conflict) {
      throw createHttpError("category name already in use", 409);
    }
  }

  const category = await categoryRebo.update(categoryId, updates, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    throw createHttpError("category not found", 404);
  }

  return { category };
}

export async function deleteCategoryService(categoryId) {
  const deleted = await categoryRebo.delete(categoryId);
  if (!deleted) {
    throw createHttpError("category not found", 404);
  }
  return { message: "category deleted successfully" };
}
