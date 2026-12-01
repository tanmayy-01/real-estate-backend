const CrudRepository = require('./crud-repository');
const { DeveloperProfile } = require('../models');

class DeveloperRepository extends CrudRepository {
    constructor() {
        super(DeveloperProfile);
    }

    async findByDeveloperId(developerId, options = {}) {
        return await this.model.findOne({
            where: { developer_id: developerId },
            ...options
        });
    }
}

module.exports = DeveloperRepository;
