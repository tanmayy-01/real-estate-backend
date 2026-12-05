const { PropertyDocument } = require("../models");
const CrudRepository = require("./crud-repository");

const crud = new CrudRepository(PropertyDocument);

const createBulkPropertyDocsRepository = (data, options = {}) => crud.bulkCreate(data, options);

module.exports = {
    createBulkPropertyDocsRepository
};
