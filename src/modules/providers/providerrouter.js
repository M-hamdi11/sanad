import { Router } from "express";
import {
  changeProviderPasswordController,
  getAdminProvidersController,
  getProviderProfileController,
  getProvidersController,
  getPublicProviderByIdController,
  updateProviderAvailabilityController,
  updateProviderLocationController,
  updateProviderProfileController,
  updateProviderStatusController,
} from "./providercontroller.js";
import { validate } from "../../middllewares/validation.js";
import { authorizeRoles, protect } from "../../middllewares/auth.js";
import {
  changeProviderPasswordSchema,
  getAdminProvidersQuerySchema,
  getProvidersQuerySchema,
  providerIdParamSchema,
  updateProviderAvailabilitySchema,
  updateProviderLocationSchema,
  updateProviderProfileSchema,
  updateProviderStatusSchema,
} from "../../common/schemas.js";

const provider_router = Router();

provider_router.get(
  "/me",
  protect,
  authorizeRoles("provider"),
  getProviderProfileController
);
provider_router.patch(
  "/me",
  protect,
  authorizeRoles("provider"),
  validate(updateProviderProfileSchema),
  updateProviderProfileController
);
provider_router.patch(
  "/me/password",
  protect,
  authorizeRoles("provider"),
  validate(changeProviderPasswordSchema),
  changeProviderPasswordController
);
provider_router.patch(
  "/me/availability",
  protect,
  authorizeRoles("provider"),
  validate(updateProviderAvailabilitySchema),
  updateProviderAvailabilityController
);
provider_router.patch(
  "/me/location",
  protect,
  authorizeRoles("provider"),
  validate(updateProviderLocationSchema),
  updateProviderLocationController
);

provider_router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  validate(getAdminProvidersQuerySchema),
  getAdminProvidersController
);
provider_router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  validate(updateProviderStatusSchema),
  updateProviderStatusController
);
provider_router.get(
  "/",
  validate(getProvidersQuerySchema),
  getProvidersController
);
provider_router.get(
  "/:id",
  validate(providerIdParamSchema),
  getPublicProviderByIdController
);

export default provider_router;