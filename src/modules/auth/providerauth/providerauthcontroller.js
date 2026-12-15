import {
    adminSignInService,
    forgotPasswordService,
    getAuthSessionService,
    logoutService,
    providerSignInService,
    providerSignUpService,
    resetPasswordService,
} from "./providerauthservice.js";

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

export async function logoutController(req, res, next) {
    try {
        const result = await logoutService(req.token, req.user);
        res.status(200).json(result);
    } catch (err) {
        next(err);
    }
}

export async function forgotPasswordController(req, res, next) {
    try {
        const result = await forgotPasswordService(req.body);
        res.status(200).json(result);
    } catch (err) {
        next(err);
    }
}

export async function resetPasswordController(req, res, next) {
    try {
        const result = await resetPasswordService(req.body);
        res.status(200).json(result);
    } catch (err) {
        next(err);
    }
}

export async function adminSignInController(req, res, next) {
    try {
        const result = await adminSignInService(req.body);
        res.status(200).json(result);
    } catch (err) {
        next(err);
    }
}