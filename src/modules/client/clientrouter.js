import { Router } from "express";
import {
  changeClientPasswordController,
  getAdminClientsController,
  getClientProfileController,
  updateClientLocationController,
  updateClientProfileController,
  updateClientStatusController,
} from "./clientcontroller.js";
import { validate } from "../../middllewares/validation.js";
import { authorizeRoles, protect } from "../../middllewares/auth.js";
import {
  changeClientPasswordSchema,
  getAdminClientsQuerySchema,
  updateClientLocationSchema,
  updateClientProfileSchema,
  updateClientStatusSchema,
} from "../../common/schemas.js";

const client_router = Router();

client_router.get(
  "/me",
  protect,
  authorizeRoles("client"),
  getClientProfileController
);
client_router.patch(
  "/me",
  protect,
  authorizeRoles("client"),
  validate(updateClientProfileSchema),
  updateClientProfileController
);
client_router.patch(
  "/me/password",
  protect,
  authorizeRoles("client"),
  validate(changeClientPasswordSchema),
  changeClientPasswordController
);
client_router.patch(
  "/me/location",
  protect,
  authorizeRoles("client"),
  validate(updateClientLocationSchema),
  updateClientLocationController
);

client_router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  validate(getAdminClientsQuerySchema),
  getAdminClientsController
);
client_router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  validate(updateClientStatusSchema),
  updateClientStatusController
);

export default client_router;