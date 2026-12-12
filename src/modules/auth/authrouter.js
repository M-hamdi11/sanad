import { Router } from "express";
import {
  forgotPasswordController,
  getAuthSessionController,
  logoutController,
  providerSignInController,
  providerSignUpController,
  resetPasswordController,
} from "./authcontroller.js";
import { protect } from "../../middllewares/auth.js";
import { validate } from "../../middllewares/validation.js";
import {
  forgotPasswordSchema,
  providerSignInSchema,
  providerSignUpSchema,
  resetPasswordSchema,
} from "../../common/schemas.js";

const auth_router = Router();

auth_router.post(
  "/provider/signup",
  validate(providerSignUpSchema),
  providerSignUpController
);
auth_router.post(
  "/provider/signin",
  validate(providerSignInSchema),
  providerSignInController
);
auth_router.post("/logout", protect, logoutController);
auth_router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  forgotPasswordController
);
auth_router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  resetPasswordController
);
auth_router.get("/me", protect, getAuthSessionController);

export default auth_router;
