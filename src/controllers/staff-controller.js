const { successResponse } = require("../utils");
const { createStaffService } = require("../services");

const createStaffController = (req, res, next) => {
  try {
    const staff = createStaffService(req.user.id, req.body);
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
