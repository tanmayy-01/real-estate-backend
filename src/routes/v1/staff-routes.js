const express = require("express");
const { USER_ROLES } = require("../../constants");
const { AuthMiddlewares, validateRequest } = require("../../middlewares");
const {
  createStaffController,
  getAllStaffController,
  getStaffByIdController,
  updateStaffController,
  deleteStaffController,
} = require("../../controllers");

const router = express.Router();

router.use(
  AuthMiddlewares.checkAuth,
  AuthMiddlewares.checkRole(USER_ROLES.DEVELOPER),
);

router.post("/", createStaffController);
router.get("/", getAllStaffController);
router.get("/:id", getStaffByIdController);
router.patch("/:id", updateStaffController);
router.delete("/:id", deleteStaffController);

module.exports = router;
