import {
  clientForgotPasswordService,
  clientResetPasswordService,
  clientSignInService,
  clientSignUpService,
} from "./clientauthservice.js";

export async function clientSignUpController(req, res, next) {
  try {
    const result = await clientSignUpService(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function clientSignInController(req, res, next) {
  try {
    const result = await clientSignInService(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function clientForgotPasswordController(req, res, next) {
  try {
    const result = await clientForgotPasswordService(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function clientResetPasswordController(req, res, next) {
  try {
    const result = await clientResetPasswordService(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
