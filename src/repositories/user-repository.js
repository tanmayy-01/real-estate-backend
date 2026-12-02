const { Op } = require('sequelize');
const CrudRepository = require('./crud-repository');
const { User, Role, DeveloperProfile } = require('../models');

const USER_WITH_ROLES_INCLUDE = [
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
];

class UserRepository extends CrudRepository {
    constructor() {
        super(User);
    }

    async findByEmail(email, options = {}) {
        return await this.findOne({
            where: { email },
            ...options
        });
    }

    async findByEmailOrPhone(email, phoneNumber, options = {}) {
        return await this.findOne({
            where: {
                [Op.or]: [
                    { email },
                    { phone_number: phoneNumber }
                ]
            },
            ...options
        });
    }

    async findOneWithRoles(where, options = {}) {
        return await this.findOne({
            where,
            include: USER_WITH_ROLES_INCLUDE,
            ...options
        });
    }

    async findByIdWithRoles(id, options = {}) {
        return await this.findById(id, {
            include: USER_WITH_ROLES_INCLUDE,
            ...options
        });
    }

    async findByEmailWithRoles(email, options = {}) {
        return await this.findOneWithRoles({ email }, options);
    }

    async findByIdentifierWithRoles({ email, phone_number }, options = {}) {
        if (email && phone_number) {
            return await this.findOneWithRoles(
                { [Op.or]: [{ email }, { phone_number }] },
                options
            );
        }
        const where = email ? { email } : { phone_number };
        return await this.findOneWithRoles(where, options);
    }
}

module.exports = UserRepository;
