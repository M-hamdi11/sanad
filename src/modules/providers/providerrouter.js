import { Router } from "express";
import {
  changeProviderPasswordController,
  getProviderProfileController,
  getProvidersController,
  getPublicProviderByIdController,
  providerSignInController,
  providerSignUpController,
  updateProviderAvailabilityController,
  updateProviderLocationController,
  updateProviderProfileController,
} from "./providercontroller.js";
import { validate } from "../../middllewares/validation.js";
import { authorizeRoles, protect } from "../../middllewares/auth.js";
import {
  changeProviderPasswordSchema,
  getProvidersQuerySchema,
  providerIdParamSchema,
  providerSignInSchema,
  providerSignUpSchema,
  updateProviderAvailabilitySchema,
  updateProviderLocationSchema,
  updateProviderProfileSchema,
} from "../../common/schemas.js";

const provider_router = Router();

provider_router.post(
  "/signup/provider",
  validate(providerSignUpSchema),
  providerSignUpController
);
provider_router.post(
  "/signin/provider",
  validate(providerSignInSchema),
  providerSignInController
);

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