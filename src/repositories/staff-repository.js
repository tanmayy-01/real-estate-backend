const CrudRepository = require('./crud-repository');
const { DeveloperStaff } = require('../models');

const CRUD = new CrudRepository(DeveloperStaff);

const createStaffRepository = (data, options = {}) => CRUD.create(data, options);

const getAllStaffRepository = (options = {}) => CRUD.getAll(options);

const getStaffByIdRepository = (id, options = {}) => CRUD.get(id, options);

const updateStaffRepository = (id, data, options = {}) => CRUD.update(id, data, options);

const deleteStaffRepository = (id) => CRUD.destroy(id);

module.exports = {
    createStaffRepository,
    getAllStaffRepository,
    getStaffByIdRepository,
    updateStaffRepository,
    deleteStaffRepository
};