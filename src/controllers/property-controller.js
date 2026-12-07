const {
  createPropertyService,
  getAllPropertiesService,
  getPropertyByIdService,
  updatePropertyService,
  deletePropertyService,
  createPropertyConfigService,
  getAllPropertyConfigsService,
  getPropertyConfigByIdService,
  updatePropertyConfigService,
  deletePropertyConfigService,
} = require("../services");
const { STATUS_CODES } = require("../constants");
const { successResponse, errorResponse } = require("../utils");

const createPropertyController = async (req, res, next) => {
  try {
    const property = await createPropertyService(req.user.id, req.body);
    return res
      .status(STATUS_CODES.CREATED)
      .json(successResponse("Property created successfully", property));
  } catch (error) {
    next(error);
  }
};

const getAllPropertiesController = async (req, res, next) => {
  try {
    const properties = await getAllPropertiesService(req.user.id, req.query.search);
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("All Properties fetched successfully", properties));
  } catch (error) {
    next(error)
  }
};

const getPropertyByIdController = async (req, res, next) => {
  try {
    const property = await getPropertyByIdService(req.params.id);
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("Property fetched successfully", property));
  } catch (error) {
    next(error);
  }
};

const updatePropertyController = async (req, res, next) => {
  try {
    const property = await updatePropertyService(
      req.params.id,
      req.user.id,
      req.body
    );
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("Property updated successfully", property));
  } catch (error) {
    next(error);
  }
};

const deletePropertyController = async (req, res, next) => {
  try {
    const result = await deletePropertyService(req.params.id, req.user.id);
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("Property deleted successfully", result));
  } catch (error) {
    next(error);
  }
};

const createPropertyConfigController = async (req, res, next) => {
  try {
    const config = await createPropertyConfigService(
      req.params.propertyId,
      req.body
    );
    return res
      .status(STATUS_CODES.CREATED)
      .json(successResponse("Property config created successfully", config));
  } catch (error) {
    next(error);
  }
};

const getAllPropertyConfigsController = async (req, res, next) => {
  try {
    const configs = await getAllPropertyConfigsService(req.params.propertyId);
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("All property configs fetched successfully", configs));
  } catch (error) {
    next(error);
  }
};

const getPropertyConfigByIdController = async (req, res, next) => {
  try {
    const config = await getPropertyConfigByIdService(req.params.configId);
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("Property config fetched successfully", config));
  } catch (error) {
    next(error);
  }
};

const updatePropertyConfigController = async (req, res, next) => {
  try {
    const config = await updatePropertyConfigService(
      req.params.configId,
      req.body
    );
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("Property config updated successfully", config));
  } catch (error) {
    next(error);
  }
};

const deletePropertyConfigController = async (req, res, next) => {
  try {
    const result = await deletePropertyConfigService(req.params.configId);
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("Property config deleted successfully", result));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPropertyController,
  getAllPropertiesController,
  getPropertyByIdController,
  updatePropertyController,
  deletePropertyController,
  createPropertyConfigController,
  getAllPropertyConfigsController,
  getPropertyConfigByIdController,
  updatePropertyConfigController,
  deletePropertyConfigController,
};
