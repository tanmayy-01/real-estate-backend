'use strict';

const { USER_ROLES } = require('../constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add seed commands here.
     *
     * Example:
     * await queryInterface.bulkInsert('People', [{
     *   name: 'John Doe',
     *   isBetaMember: false
     * }], {});
    */

     const now = new Date();
     const roles = Object.values(USER_ROLES).map((role) => ({
      name: role,
      createdAt: now,
      updatedAt: now,
    }));
    await queryInterface.bulkInsert("roles", roles, {
      ignoreDuplicates: true,
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
    await queryInterface.bulkDelete(
      "roles",
      {
        name: Object.values(USER_ROLES),
      },
      {}
    );
  }
};
