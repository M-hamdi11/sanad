import {
  getAuthSessionService,
  providerSignInService,
  providerSignUpService,
} from "./authservice.js";

export async function providerSignUpController(req, res, next) {
  try {
    const result = await providerSignUpService(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function providerSignInController(req, res, next) {
  try {
    const result = await providerSignInService(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getAuthSessionController(req, res, next) {
  try {
    const result = getAuthSessionService(req.user);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
