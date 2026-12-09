const { PropertyConfiguration } = require("../models");
const CrudRepository = require("./crud-repository");

const crud = new CrudRepository(PropertyConfiguration);

const createPropertyConfigRepository = (data) => crud.create(data);

const getAllPropertyConfigsRepository = (options = {}) => crud.getAll(options);

const getPropertyConfigByIdRepository = (id) => crud.get(id);

const updatePropertyConfigRepository = (id, data) => crud.update(id, data);

const deletePropertyConfigRepository = (id) => crud.destroy(id);

const createBulkPropertyConfigRepository = (data, options = {}) => crud.bulkCreate(data, options);

const deletePropertyConfigsByPropertyIdRepository = (propertyId, options = {}) =>
  crud.destroyWhere({ ...options, where: { property_id: propertyId } });

module.exports = {
  createPropertyConfigRepository,
  getAllPropertyConfigsRepository,
  getPropertyConfigByIdRepository,
  updatePropertyConfigRepository,
  deletePropertyConfigRepository,
  createBulkPropertyConfigRepository,
  deletePropertyConfigsByPropertyIdRepository
};
