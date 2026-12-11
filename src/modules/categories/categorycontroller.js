import {
  createCategoryService,
  deleteCategoryService,
  getCategoriesService,
  getCategoryByIdService,
  updateCategoryService,
} from "./categoryservice.js";

export async function createCategoryController(req, res, next) {
  try {
    const result = await createCategoryService(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getCategoriesController(req, res, next) {
  try {
    const query = req.validated?.query || req.query;
    const result = await getCategoriesService(query);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getCategoryByIdController(req, res, next) {
  try {
    const result = await getCategoryByIdService(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateCategoryController(req, res, next) {
  try {
    const result = await updateCategoryService(req.params.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteCategoryController(req, res, next) {
  try {
    const result = await deleteCategoryService(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
