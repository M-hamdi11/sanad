import {
  changeClientPasswordService,
  getAdminClientsService,
  getClientProfileService,
  updateClientLocationService,
  updateClientProfileService,
  updateClientStatusService,
} from "./clientservice.js";

export async function getClientProfileController(req, res, next) {
  try {
    const result = await getClientProfileService(req.user.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateClientProfileController(req, res, next) {
  try {
    const result = await updateClientProfileService(req.user.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function changeClientPasswordController(req, res, next) {
  try {
    const result = await changeClientPasswordService(req.user.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateClientLocationController(req, res, next) {
  try {
    const result = await updateClientLocationService(req.user.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getAdminClientsController(req, res, next) {
  try {
    const query = req.validated?.query || req.query;
    const result = await getAdminClientsService(query);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateClientStatusController(req, res, next) {
  try {
    const result = await updateClientStatusService(req.params.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}