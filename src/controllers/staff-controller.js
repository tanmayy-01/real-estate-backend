const { STATUS_CODES } = require("../constants");
const { successResponse } = require("../utils");
const {
  createStaffService,
  getAllStaffService,
  getStaffByIdService,
} = require("../services");

const createStaffController = async (req, res, next) => {
  try {
    const staff = await createStaffService(req.user.id, req.body);
    return res
      .status(STATUS_CODES.CREATED)
      .json(successResponse("Staff created successfully", staff));
  } catch (error) {
    next(error);
  }
};

const getAllStaffController = async (req, res, next) => {
  try {
    const staffList = await getAllStaffService(req.user.id);
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("Staff retrieved successfully", staffList));
  } catch (error) {
    next(error);
  }
};

const getStaffByIdController = async (req, res, next) => {
  try {
    const staff = await getStaffByIdService(req.params.id);
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("Staff retrieved successfully", staff));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStaffController,
  getAllStaffController,
  getStaffByIdController,
};
