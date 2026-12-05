const { PropertyMedia } = require("../models");
const CrudRepository = require("./crud-repository");

const crud = new CrudRepository(PropertyMedia);

const createBulkPropertyMediaRepository = (data, options = {}) => crud.bulkCreate(data, options);

module.exports = {
    createBulkPropertyMediaRepository
};
