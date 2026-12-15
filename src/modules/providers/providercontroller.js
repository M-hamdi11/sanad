import {
  changeProviderPasswordService,
  getAdminProvidersService,
  getProviderProfileService,
  getProvidersService,
  getPublicProviderByIdService,
  updateProviderAvailabilityService,
  updateProviderLocationService,
  updateProviderProfileService,
  updateProviderStatusService,
} from "./providerservice.js";

export async function getProviderProfileController(req, res, next) {
  try {
    const result = await getProviderProfileService(req.user.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateProviderProfileController(req, res, next) {
  try {
    const result = await updateProviderProfileService(req.user.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function changeProviderPasswordController(req, res, next) {
  try {
    const result = await changeProviderPasswordService(req.user.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateProviderAvailabilityController(req, res, next) {
  try {
    const result = await updateProviderAvailabilityService(
      req.user.id,
      req.body
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateProviderLocationController(req, res, next) {
  try {
    const result = await updateProviderLocationService(req.user.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getProvidersController(req, res, next) {
  try {
    const query = req.validated?.query || req.query;
    const result = await getProvidersService(query);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getPublicProviderByIdController(req, res, next) {
  try {
    const result = await getPublicProviderByIdService(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getAdminProvidersController(req, res, next) {
  try {
    const query = req.validated?.query || req.query;
    const result = await getAdminProvidersService(query);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateProviderStatusController(req, res, next) {
  try {
    const result = await updateProviderStatusService(req.params.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
