'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        'users',
        'email_verified_at',
        { type: Sequelize.DATE, allowNull: true }, // null = sin verificar
        { transaction }
      );

      // Las cuentas que ya existían quedan como verificadas
      await queryInterface.sequelize.query(
        'UPDATE users SET email_verified_at = CURRENT_TIMESTAMP',
        { transaction }
      );

      await queryInterface.createTable(
        'email_verification_tokens',
        {
          id: {
            type: Sequelize.INTEGER,
            autoIncrement: true,
            primaryKey: true,
          },
          user_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: { model: 'users', key: 'id' },
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
          },
          token_hash: {
            type: Sequelize.STRING(64),
            allowNull: false,
            unique: true,
          },
          expires_at: { type: Sequelize.DATE, allowNull: false },
          used_at: { type: Sequelize.DATE, allowNull: true },
          created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
          },
          updated_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
          },
        },
        { transaction }
      );

      await queryInterface.addIndex('email_verification_tokens', ['user_id'], {
        transaction,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('email_verification_tokens');
    await queryInterface.removeColumn('users', 'email_verified_at');
  },
};