'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('passwords', 'checked_second_btc', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });
  },
// TODO Настроить нормально миграции
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('passwords', 'checked_second_btc');
  }
};
