const { STATUS_CODES } = require("../constants");
const { successResponse } = require("../utils");
const{
    createFacilityCompanyService,
    getAllFacilityCompaniesService,
    getFacilityCompanyByIdService,
    updateFacilityCompanyService,
    deleteFacilityCompanyService
} = require("../services");

const createFacilityCompanyController = async (req, res, next) => {
  try {
    const company = await createFacilityCompanyService(req.user.id, req.body);
    return res
    .status(STATUS_CODES.CREATED)
    .json(successResponse("Company created successfully",company));
  } catch (error) {
    next(error);
  }
};

const getAllFacilityCompaniesController = async (req, res, next) => {
  try {
    const companies = await getAllFacilityCompaniesService(req.user.id);
    return res
    .status(STATUS_CODES.OK)
    .json(successResponse("Companies retrieved successfully",companies));
  } catch (error) {
    next(error);
  }
};

const getFacilityCompanyByIdController = async (req, res, next) => {
  try {
    const company = await getFacilityCompanyByIdService(req.params.id, req.user.id);
    return res
    .status(STATUS_CODES.OK)
    .json(successResponse("Company retrieved successfully",company));
  } catch (error) {
    next(error);
  }
};

const updateFacilityCompanyController = async (req, res, next) => {
  try {
    const company = await updateFacilityCompanyService(req.params.id, req.user.id, req.body);
    return res
    .status(STATUS_CODES.OK)
    .json(successResponse("Company updated successfully",company));
  } catch (error) {
    next(error);
  }
};

const deleteFacilityCompanyController = async (req, res, next) => {
  try {
    const company = await deleteFacilityCompanyService(req.params.id, req.user.id);
    return res
    .status(STATUS_CODES.OK)
    .json(successResponse("Company deleted successfully", company));
  } catch (error) {
    next(error);
  }
};


module.exports = {
  createFacilityCompanyController,
  getAllFacilityCompaniesController,
  getFacilityCompanyByIdController,
  updateFacilityCompanyController,
  deleteFacilityCompanyController
};