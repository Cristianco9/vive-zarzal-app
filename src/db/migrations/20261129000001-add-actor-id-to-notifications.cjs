'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('notifications', 'actor_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.addIndex(
      'notifications',
      ['user_id', 'actor_id', 'type', 'related_publication_id'],
      { name: 'notifications_dedupe_idx' }
    );
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('notifications', 'notifications_dedupe_idx');
    await queryInterface.removeColumn('notifications', 'actor_id');
  },
};