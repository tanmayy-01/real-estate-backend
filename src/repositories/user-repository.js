const { Op } = require('sequelize');
const CrudRepository = require('./crud-repository');
const { User, Role, DeveloperProfile } = require('../models');

class UserRepository extends CrudRepository {
    constructor() {
        super(User);
    }

    async findByEmail(email, options = {}) {
        return await this.model.findOne({
            where: { email },
            ...options
        });
    }

    async findByEmailOrPhone(email, phoneNumber, options = {}) {
        return await this.model.findOne({
            where: {
                [Op.or]: [
                    { email },
                    { phone_number: phoneNumber }
                ]
            },
            ...options
        });
    }

    async findByIdWithRoles(id, options = {}) {
        return await this.model.findByPk(id, {
            include: [
                {
                    model: Role,
                    as: 'roles',
                    attributes: ['id', 'name'],
                    through: { attributes: [] }
                },
                {
                    model: DeveloperProfile,
                    as: 'developerProfile',
                    required: false
                }
            ],
            ...options
        });
    }

    async findByEmailWithRoles(email, options = {}) {
        return await this.model.findOne({
            where: { email },
            include: [
                {
                    model: Role,
                    as: 'roles',
                    attributes: ['id', 'name'],
                    through: { attributes: [] }
                },
                {
                    model: DeveloperProfile,
                    as: 'developerProfile',
                    required: false
                }
            ],
            ...options
        });
    }
}

module.exports = UserRepository;
