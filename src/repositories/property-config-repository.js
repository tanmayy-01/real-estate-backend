const { PropertyConfiguration } = require("../models");
const CrudRepository = require("./crud-repository");

const crud = new CrudRepository(PropertyConfiguration);

const createPropertyConfigRepository = (data) => crud.create(data);

const getAllPropertyConfigsRepository = (options = {}) => crud.getAll(options);

const getPropertyConfigByIdRepository = (id) => crud.get(id);

const updatePropertyConfigRepository = (id, data) => crud.update(id, data);

const deletePropertyConfigRepository = (id) => crud.destroy(id);

module.exports = {
  createPropertyConfigRepository,
  getAllPropertyConfigsRepository,
  getPropertyConfigByIdRepository,
  updatePropertyConfigRepository,
  deletePropertyConfigRepository,
};
