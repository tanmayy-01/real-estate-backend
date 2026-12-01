const { STATUS_CODES } = require('../constants');
const { AppError } = require('../utils');

class CrudRepository {
    constructor(model) {
        this.model = model;
    }

    async create(data, options = {}) {
        return await this.model.create(data, options);
    }

    async destroy(id, options = {}) {
        const response = await this.model.destroy({
            ...options,
            where: { id }
        });
        if (!response) {
            throw new AppError('Resource not found to delete', STATUS_CODES.NOT_FOUND);
        }
        return response;
    }

    async get(id, options = {}) {
        const response = await this.model.findByPk(id, options);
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

    async update(id, data, options = {}) {
        const existing = await this.model.findByPk(id, options);
        if (!existing) {
            throw new AppError('Resource not found', STATUS_CODES.NOT_FOUND);
        }
        await this.model.update(data, {
            ...options,
            where: { id }
        });
        return await this.get(id, options);
    }
}

module.exports = CrudRepository;