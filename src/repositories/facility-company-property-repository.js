const CrudRepository = require('./crud-repository');
const { FacilityCompanyProperty } = require('../models');

const CRUD = new CrudRepository(FacilityCompanyProperty);

const bulkCreateFacilityCompanyPropertiesRepository = (data, options = {}) =>
  CRUD.bulkCreate(data, options);

const deleteFacilityCompanyPropertiesByCompanyIdRepository = (facilityCompanyId, options = {}) =>
  CRUD.destroyWhere({ ...options, where: { facility_company_id: facilityCompanyId } });

module.exports = {
  bulkCreateFacilityCompanyPropertiesRepository,
  deleteFacilityCompanyPropertiesByCompanyIdRepository,
};
