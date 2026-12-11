import { Router } from "express";
import {
  createCategoryController,
  deleteCategoryController,
  getCategoriesController,
  getCategoryByIdController,
  updateCategoryController,
} from "./categorycontroller.js";
import { authorizeRoles, protect } from "../../middllewares/auth.js";
import { validate } from "../../middllewares/validation.js";
import {
  categoryIdParamSchema,
  createCategorySchema,
  getCategoriesQuerySchema,
  updateCategorySchema,
} from "../../common/schemas.js";

const category_router = Router();

category_router.get(
  "/",
  validate(getCategoriesQuerySchema),
  getCategoriesController
);
category_router.get(
  "/:id",
  validate(categoryIdParamSchema),
  getCategoryByIdController
);

category_router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  validate(createCategorySchema),
  createCategoryController
);
category_router.patch(
  "/:id",
  protect,
  authorizeRoles("admin"),
  validate(updateCategorySchema),
  updateCategoryController
);
category_router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  validate(categoryIdParamSchema),
  deleteCategoryController
);

export default category_router;
