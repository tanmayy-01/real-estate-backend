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
  createBulkPropertyConfigRepository,
  deletePropertyConfigsByPropertyIdRepository,
  createBulkPropertyMediaRepository,
  deletePropertyMediaByPropertyIdRepository,
  createBulkPropertyDocsRepository,
  deletePropertyDocsByPropertyIdRepository
} = require("../repositories");
const { Op } = require("sequelize");
const { sequelize } = require("../models");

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

  const { configurations = [], media = [], documents = [], ...propertyData } = data;

  return await sequelize.transaction(async (transaction) => {
    const property = await createPropertyRepository({
      ...propertyData,
      developer_id: developerId,
      approval_status: STATUS.PENDING,
    }, { transaction });

    if (configurations.length > 0) {
      await createBulkPropertyConfigRepository(configurations.map((c) => ({
        ...c,
        property_id: property.id,
      })), { transaction });
    }

    if (media.length > 0) {
      await createBulkPropertyMediaRepository(media.map((m) => ({
        ...m,
        property_id: property.id,
      })), { transaction });
    }

    if (documents.length > 0) {
      await createBulkPropertyDocsRepository(documents.map((d) => ({
        ...d,
        property_id: property.id,
        verification_status: STATUS.PENDING,
      })), { transaction });
    }

    return property;
  });

};

const getAllPropertiesService = async (developerId, search = "") => {
  const query = typeof search === "string" ? search.trim() : "";
  const where = {};

  if (developerId) {
    where.developer_id = developerId;
  }

  if (query) {
    where[Op.or] = [
      { property_name: { [Op.like]: `%${query}%` } },
      { city: { [Op.like]: `%${query}%` } },
    ];
  }

  return await getAllPropertiesRepository({
    ...(developerId || query ? { where } : {}),
    include: ['configurations', 'media', 'documents']
  });
};

const getPropertyByIdService = async (id) => {
  const propertyId = parsePropertyId(id);
  return await getPropertyByIdRepository(propertyId, {
    include: ['configurations', 'media', 'documents'],
  });
};

const syncPropertyChildren = async (
  items,
  propertyId,
  deleteByPropertyIdFn,
  bulkCreateFn,
  mapItem,
  transaction
) => {
  if (items === undefined) return;
  await deleteByPropertyIdFn(propertyId, { transaction });
  if (items.length > 0) {
    await bulkCreateFn(
      items.map((item, index) => mapItem(item, propertyId, index)),
      { transaction }
    );
  }
};

const updatePropertyService = async (id, developerId, data) => {
  const propertyId = await getOwnedProperty(id, developerId);
  const { configurations, media, documents, ...propertyData } = data;

  return await sequelize.transaction(async (transaction) => {
    if (Object.keys(propertyData).length > 0) {
      await updatePropertyRepository(propertyId, propertyData, { transaction });
    }

    await syncPropertyChildren(
      configurations,
      propertyId,
      deletePropertyConfigsByPropertyIdRepository,
      createBulkPropertyConfigRepository,
      (c, pid) => ({ ...c, property_id: pid }),
      transaction
    );

    await syncPropertyChildren(
      media,
      propertyId,
      deletePropertyMediaByPropertyIdRepository,
      createBulkPropertyMediaRepository,
      (m, pid, idx) => ({
        ...m,
        display_order: m.display_order ?? idx,
        property_id: pid,
      }),
      transaction
    );

    await syncPropertyChildren(
      documents,
      propertyId,
      deletePropertyDocsByPropertyIdRepository,
      createBulkPropertyDocsRepository,
      (d, pid) => ({
        ...d,
        property_id: pid,
        verification_status: STATUS.PENDING,
      }),
      transaction
    );

    return await getPropertyByIdRepository(propertyId, {
      include: ['configurations', 'media', 'documents'],
      transaction,
    });
  });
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
  createBulkPropertyConfigRepository
};
