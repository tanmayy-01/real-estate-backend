const { STATUS_CODES } = require("../constants");
const {
  createStaffRepository,
  getAllStaffRepository,
  getStaffByIdRepository,
  updateStaffRepository,
  deleteStaffRepository
} = require("../repositories");
const { AppError } = require("../utils");

const getOwnedStaff = async (id, developerId) => {
  const staff = await getStaffByIdRepository(id);
  if (!staff) {
    throw new AppError("Staff not found", STATUS_CODES.NOT_FOUND);
  }

  if(staff.developer_id !== developerId) {
    throw new AppError("You are not authorized to modify this staff", STATUS_CODES.FORBIDDEN);
  }
  return id;
};

const createStaffService = async (developerId, staffData) => {
  const {fullName, email, phoneNumber} = staffData;
  
  return await createStaffRepository({
    ...staffData,
    developer_id: developerId,
  });
};

const getAllStaffService = async (developerId) => {
  return await getAllStaffRepository({
    where: { developer_id: developerId },
  });
};

const getStaffByIdService = async (id) => {
  return await getStaffByIdRepository(id);
};

const updateStaffService = async (id, developerId, staffData) => {
  const staff = await getStaffByIdRepository(id);
  if (!staff) {
    throw new AppError("Staff not found", STATUS_CODES.NOT_FOUND);
  }
  return await updateStaffRepository(id, {
    ...staffData,
    developer_id: developerId,
  });
};

const deleteStaffService = async (id) => {
  const staff = await getStaffByIdRepository(id);
  if (!staff) {
    throw new AppError("Staff not found", STATUS_CODES.NOT_FOUND);
  }
  return await deleteStaffRepository(id);
};

module.exports = {
  createStaffService,
  getAllStaffService,
  getStaffByIdService,
  updateStaffService,
  deleteStaffService,
};
