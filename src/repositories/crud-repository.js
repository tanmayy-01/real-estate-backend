const { STATUS_CODES } = require('../constants');
const { AppError } = require('../utils');

class CrudRepository {
    constructor(model) {
        this.model = model;
    }

    async create(data, options = {}) {
        return await this.model.create(data, options);
    }

    async bulkCreate(data, options = {}) {
        return await this.model.bulkCreate(data, options);
    }

    async destroy(id, options = {}) {
        const pk = this.model.primaryKeyAttribute || 'id';
        const response = await this.model.destroy({
            ...options,
            where: { [pk]: id }
        });
        if (!response) {
            throw new AppError('Resource not found to delete', STATUS_CODES.NOT_FOUND);
        }
        return response;
    }

    async findById(id, options = {}) {
        return await this.model.findByPk(id, options);
    }

    async get(id, options = {}) {
        const response = await this.findById(id, options);
        if (!response) {
            throw new AppError('Resource not found', STATUS_CODES.NOT_FOUND);
        }
        return response;
    }

    async getAll(options = {}) {
        return await this.model.findAll(options);
    }

    async findOne(options = {}) {
        return await this.model.findOne(options);
    }

    async findAndCountAll(options = {}) {
        return await this.model.findAndCountAll(options);
    }

    async count(options = {}) {
        return await this.model.count(options);
    }

    async updateWhere(data, options = {}) {
        return await this.model.update(data, options);
    }

    async destroyWhere(options = {}) {
        return await this.model.destroy(options);
    }

    async update(id, data, options = {}) {
        const pk = this.model.primaryKeyAttribute || 'id';
        await this.get(id, options);
        await this.updateWhere(data, {
            ...options,
            where: { [pk]: id }
        });
        return await this.get(id, options);
    }
}

module.exports = CrudRepository;