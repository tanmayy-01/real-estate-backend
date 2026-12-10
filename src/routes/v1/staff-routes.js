const express = require("express");
const { USER_ROLES } = require("../../constants");
const { AuthMiddlewares, validateRequest } = require("../../middlewares");
const {
  createStaffController,
  getAllStaffController,
  getStaffByIdController,
} = require("../../controllers");

const router = express.Router();

router.use(
  AuthMiddlewares.checkAuth,
  AuthMiddlewares.checkRole(USER_ROLES.DEVELOPER),
);

router.post("/", createStaffController);
router.get("/", getAllStaffController);
router.get("/:id", getStaffByIdController);

module.exports = router;
