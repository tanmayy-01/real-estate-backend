const CrudRepository = require('./crud-repository');
const { DeveloperDocument } = require('../models');

class DeveloperDocumentRepository extends CrudRepository {
    constructor() {
        super(DeveloperDocument);
    }

    async bulkCreate(documents, options = {}) {
        return await this.model.bulkCreate(documents, options);
    }

    async findByDeveloperId(developerId, options = {}) {
        return await this.model.findAll({
            where: { developer_id: developerId },
            ...options
        });
    }
}

module.exports = DeveloperDocumentRepository;
