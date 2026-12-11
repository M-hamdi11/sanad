import { Router } from "express";
import {
  getAuthSessionController,
  providerSignInController,
  providerSignUpController,
} from "./authcontroller.js";
import { protect } from "../../middllewares/auth.js";
import { validate } from "../../middllewares/validation.js";
import {
  providerSignInSchema,
  providerSignUpSchema,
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
auth_router.get("/me", protect, getAuthSessionController);

export default auth_router;
