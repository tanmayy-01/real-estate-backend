const { PropertyDocument } = require("../models");
const CrudRepository = require("./crud-repository");

const crud = new CrudRepository(PropertyDocument);

const createBulkPropertyDocsRepository = (data, options = {}) => crud.bulkCreate(data, options);

const deletePropertyDocsByPropertyIdRepository = (propertyId, options = {}) =>
    crud.destroyWhere({ ...options, where: { property_id: propertyId } });

module.exports = {
    createBulkPropertyDocsRepository,
    deletePropertyDocsByPropertyIdRepository
};
