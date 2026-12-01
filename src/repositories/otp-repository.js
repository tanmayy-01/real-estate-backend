const { Op } = require('sequelize');
const CrudRepository = require('./crud-repository');
const { Otp } = require('../models');

class OtpRepository extends CrudRepository {
    constructor() {
        super(Otp);
    }

    async findLatestValidOtp(email, purpose, options = {}) {
        return await this.model.findOne({
            where: {
                email,
                purpose,
                is_used: false,
                expires_at: {
                    [Op.gt]: new Date()
                }
            },
            order: [['createdAt', 'DESC']],
            ...options
        });
    }

    async invalidateActiveOtps(email, purpose, options = {}) {
        return await this.model.update(
            { is_used: true },
            {
                where: {
                    email,
                    purpose,
                    is_used: false
                },
                ...options
            }
        );
    }
}

module.exports = OtpRepository;
