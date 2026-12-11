const CrudRepository = require('./crud-repository');
const { StaffAssignedProperty } = require('../models');

const CRUD = new CrudRepository(StaffAssignedProperty);

const bulkAssignPropertiesRepository = (data, options = {}) =>
  CRUD.bulkCreate(data, options);

const deleteAssignedPropertiesByStaffIdRepository = (staffId, options = {}) =>
  CRUD.destroyWhere({ ...options, where: { staff_id: staffId } });

module.exports = {
  bulkAssignPropertiesRepository,
  deleteAssignedPropertiesByStaffIdRepository,
};
