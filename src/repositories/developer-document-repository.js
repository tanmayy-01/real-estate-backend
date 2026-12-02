const CrudRepository = require('./crud-repository');
const { DeveloperDocument } = require('../models');

class DeveloperDocumentRepository extends CrudRepository {
    constructor() {
        super(DeveloperDocument);
    }

    async findByDeveloperId(developerId, options = {}) {
        return await this.getAll({
            where: { developer_id: developerId },
            ...options
        });
    }
}

module.exports = DeveloperDocumentRepository;
