const express = require("express");
const { USER_ROLES } = require("../../constants");
const { AuthMiddlewares, validateRequest } = require("../../middlewares");
const {
  createFacilityCompanySchema,
  updateFacilityCompanySchema,
} = require("../../validators");
const {
  createFacilityCompanyController,
  getAllFacilityCompaniesController,
  getFacilityCompanyByIdController,
  updateFacilityCompanyController,
  deleteFacilityCompanyController
} = require("../../controllers");

const router = express.Router();

router.use(
  AuthMiddlewares.checkAuth,
  AuthMiddlewares.checkRole(USER_ROLES.DEVELOPER),
);

router.post("/", validateRequest(createFacilityCompanySchema), createFacilityCompanyController);
router.get("/", getAllFacilityCompaniesController);
router.get("/:id", getFacilityCompanyByIdController);
router.put("/:id", validateRequest(updateFacilityCompanySchema), updateFacilityCompanyController);
router.delete("/:id", deleteFacilityCompanyController);

module.exports = router;
