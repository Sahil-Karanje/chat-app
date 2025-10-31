export default (sequelize, DataTypes) => {
  const Participant = sequelize.define('Participant', {
    userId: { type: DataTypes.INTEGER, allowNull: false },
    conversationId: { type: DataTypes.INTEGER, allowNull: false },
  }, { tableName: 'Participants' });

  Participant.associate = (models) => {
    Participant.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'User',
    });

    Participant.belongsTo(models.Conversation, {
      foreignKey: 'conversationId',
      as: 'Conversation',
    });
  };

  return Participant;
};
