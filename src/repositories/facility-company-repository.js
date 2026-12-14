const CrudRepository = require('./crud-repository');
const { FacilityCompany } = require('../models');

const CRUD = new CrudRepository(FacilityCompany);

const createFacilityCompanyRepository = (data, options = {}) => CRUD.create(data, options);

const getAllFacilityCompaniesRepository = (options = {}) => CRUD.getAll(options);

const getFacilityCompanyByIdRepository = (id, options = {}) => CRUD.get(id, options);

const updateFacilityCompanyRepository = (id, data, options = {}) => CRUD.update(id, data, options);

const deleteFacilityCompanyRepository = (id) => CRUD.destroy(id);

module.exports = {
    createFacilityCompanyRepository,
    getAllFacilityCompaniesRepository,
    getFacilityCompanyByIdRepository,
    updateFacilityCompanyRepository,
    deleteFacilityCompanyRepository
};