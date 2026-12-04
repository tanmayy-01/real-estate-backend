const { getAllPropertiesService } = require("../services");
const { STATUS_CODES } = require("../constants");
const { successResponse, errorResponse } = require("../utils");

const getAllPropertiesController = async (req, res) => {
  try {
    const properties = await getAllPropertiesService();
    return res
      .status(STATUS_CODES.OK)
      .json(successResponse("All Properties fetched successfully", properties));
  } catch (error) {
    return res
      .status(STATUS_CODES.INTERNAL_SERVER_ERROR)
      .json(errorResponse("Error fetching properties", [error.message]));
  }
};


module.exports = {
  getAllPropertiesController,
};