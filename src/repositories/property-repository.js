const { Property } = require("../models");
const CrudRepository = require("./crud-repository");

const crud = new CrudRepository(Property);

const createPropertyRepository = (data) => crud.create(data);

const getAllPropertiesRepository = (options = {}) => crud.getAll(options);

const getPropertyByIdRepository = (id) => crud.get(id);

const updatePropertyRepository = (id, data) => crud.update(id, data);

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
