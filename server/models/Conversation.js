export default (sequelize, DataTypes) => {
  const Conversation = sequelize.define('Conversation', {
    name: DataTypes.STRING,
    isGroup: { type: DataTypes.BOOLEAN, defaultValue: false },
  }, { tableName: 'Conversations' });

  Conversation.associate = (models) => {
    Conversation.hasMany(models.Message, {
      foreignKey: 'conversationId',
      as: 'Messages',
      onDelete: 'CASCADE',
    });

    Conversation.hasMany(models.Participant, {
      foreignKey: 'conversationId',
      as: 'Participants',
      onDelete: 'CASCADE',
    });

    Conversation.belongsToMany(models.User, {
      through: models.Participant,
      foreignKey: 'conversationId',
      otherKey: 'userId',
      as: 'Users',
    });
  };

  return Conversation;
};
