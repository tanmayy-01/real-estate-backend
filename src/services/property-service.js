const { STATUS_CODES, STATUS } = require("../constants");
const { AppError } = require("../utils");
const {
  DeveloperRepository,
  createPropertyRepository,
  getAllPropertiesRepository,
  getPropertyByIdRepository,
  updatePropertyRepository,
  deletePropertyRepository,
  countPropertiesRepository,
  createPropertyConfigRepository,
  getAllPropertyConfigsRepository,
  getPropertyConfigByIdRepository,
  updatePropertyConfigRepository,
  deletePropertyConfigRepository,
} = require("../repositories");

const developerRepository = new DeveloperRepository();

const parsePropertyId = (id) => {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new AppError("Invalid property ID", STATUS_CODES.BAD_REQUEST);
  }
  return numericId;
};

const getOwnedProperty = async (id, developerId) => {
  const propertyId = parsePropertyId(id);
  const property = await getPropertyByIdRepository(propertyId);
  if (property.developer_id !== developerId) {
    throw new AppError(
      "You are not authorized to modify this property",
      STATUS_CODES.FORBIDDEN
    );
  }
  return propertyId;
};

const createPropertyService = async (developerId, data) => {
  const profile = await developerRepository.findByDeveloperId(developerId);
  if (!profile) {
    throw new AppError(
      "Please complete your developer profile before creating a property",
      STATUS_CODES.BAD_REQUEST
    );
  }

  return await createPropertyRepository({
    ...data,
    developer_id: developerId,
    approval_status: STATUS.PENDING,
  });
};

const getAllPropertiesService = async () => {
  return await getAllPropertiesRepository();
};

const getPropertyByIdService = async (id) => {
  const propertyId = parsePropertyId(id);
  return await getPropertyByIdRepository(propertyId);
};

const updatePropertyService = async (id, developerId, data) => {
  const propertyId = await getOwnedProperty(id, developerId);
  return await updatePropertyRepository(propertyId, data);
};

const deletePropertyService = async (id, developerId) => {
  const propertyId = await getOwnedProperty(id, developerId);
  await deletePropertyRepository(propertyId);
  return { id: propertyId };
};

const getPropertyCountService = async (developerId) => {
  return await countPropertiesRepository(
    developerId ? { where: { developer_id: developerId } } : {}
  );
};

const createPropertyConfigService = async (propertyId, configData) => {
  const property = await getPropertyByIdRepository(propertyId);
  if (!property) {
    throw new AppError("Property not found", STATUS_CODES.NOT_FOUND);
  }
  return await createPropertyConfigRepository({
    ...configData,
    property_id: propertyId
  });
};

const getAllPropertyConfigsService = async (propertyId) => {
  const property = await getPropertyByIdRepository(propertyId);
  if (!property) {
    throw new AppError("Property not found", STATUS_CODES.NOT_FOUND);
  }
  return await getAllPropertyConfigsRepository({ where: { property_id: propertyId } });
};

const getPropertyConfigByIdService = async (configId) => {
  return await getPropertyConfigByIdRepository(configId);
};

const updatePropertyConfigService = async (configId, configData) => {
  return await updatePropertyConfigRepository(configId, configData);
};

const deletePropertyConfigService = async (configId) => {
  await deletePropertyConfigRepository(configId);
  return { id: configId };
};

module.exports = {
  createPropertyService,
  getAllPropertiesService,
  getPropertyByIdService,
  updatePropertyService,
  deletePropertyService,
  getPropertyCountService,
  createPropertyConfigService,
  getAllPropertyConfigsService,
  getPropertyConfigByIdService,
  updatePropertyConfigService,
  deletePropertyConfigService,
};
