const CrudRepository = require('./crud-repository');
const { FacilityCompanyDocument } = require('../models');

const CRUD = new CrudRepository(FacilityCompanyDocument);

const createFacilityCompanyDocRepository = (data, options = {}) =>
  CRUD.create(data, options);

const bulkCreateFacilityCompanyDocsRepository = (data, options = {}) =>
  CRUD.bulkCreate(data, options);

const deleteFacilityCompanyDocsByCompanyIdRepository = (facilityCompanyId, options = {}) =>
  CRUD.destroyWhere({ ...options, where: { facility_company_id: facilityCompanyId } });

module.exports = {
  createFacilityCompanyDocRepository,
  bulkCreateFacilityCompanyDocsRepository,
  deleteFacilityCompanyDocsByCompanyIdRepository,
};
