const { Property } = require("../models");
const CrudRepository = require("./crud-repository");

const crud = new CrudRepository(Property);

const createPropertyRepository = (data, options = {}) => crud.create(data, options);

const getAllPropertiesRepository = (options = {}) => crud.getAll(options);

const getPropertyByIdRepository = (id, options = {}) => crud.get(id, options);

const updatePropertyRepository = (id, data, options = {}) => crud.update(id, data, options);

const deletePropertyRepository = (id) => crud.destroy(id);

const countPropertiesRepository = (options = {}) => crud.count(options);

module.exports = {
  createPropertyRepository,
  getAllPropertiesRepository,
  getPropertyByIdRepository,
  updatePropertyRepository,
  deletePropertyRepository,
  countPropertiesRepository
};
