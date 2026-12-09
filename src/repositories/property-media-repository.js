const { PropertyMedia } = require("../models");
const CrudRepository = require("./crud-repository");

const crud = new CrudRepository(PropertyMedia);

const createBulkPropertyMediaRepository = (data, options = {}) => crud.bulkCreate(data, options);

const deletePropertyMediaByPropertyIdRepository = (propertyId, options = {}) =>
    crud.destroyWhere({ ...options, where: { property_id: propertyId } });

module.exports = {
    createBulkPropertyMediaRepository,
    deletePropertyMediaByPropertyIdRepository
};
