const CrudRepository = require('./crud-repository');
const { Role } = require('../models');

class RoleRepository extends CrudRepository {
    constructor() {
        super(Role);
    }

    async findByName(name, options = {}) {
        return await this.model.findOne({
            where: { name },
            ...options
        });
    }
}

module.exports = RoleRepository;
