const { STATUS_CODES } = require("../constants");
const { successResponse } = require("../utils");
const { createStaffService } = require("../services");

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

module.exports = {
  createStaffController,
};
