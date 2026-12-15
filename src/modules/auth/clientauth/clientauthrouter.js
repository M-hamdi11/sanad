import { Router } from "express";
import {
  clientForgotPasswordController,
  clientResetPasswordController,
  clientSignInController,
  clientSignUpController,
} from "./clientauthcontroller.js";
import {
  getAuthSessionController,
  logoutController,
} from "../providerauth/providerauthcontroller.js";
import { protect } from "../../../middllewares/auth.js";
import { validate } from "../../../middllewares/validation.js";
import {
  clientSignInSchema,
  clientSignUpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../../../common/schemas.js";

const client_auth_router = Router();

client_auth_router.post(
  "/client/signup",
  validate(clientSignUpSchema),
  clientSignUpController
);
client_auth_router.post(
  "/client/signin",
  validate(clientSignInSchema),
  clientSignInController
);
client_auth_router.post(
  "/client/forgot-password",
  validate(forgotPasswordSchema),
  clientForgotPasswordController
);
client_auth_router.post(
  "/client/reset-password",
  validate(resetPasswordSchema),
  clientResetPasswordController
);
client_auth_router.post("/client/logout", protect, logoutController);
client_auth_router.get("/client/me", protect, getAuthSessionController);

export default client_auth_router;
