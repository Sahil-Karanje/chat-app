export default (sequelize, DataTypes) => {
  const Message = sequelize.define('Message', {
    content: { type: DataTypes.STRING, allowNull: false },
    type: {
      type: DataTypes.ENUM('text', 'image', 'file'),
      defaultValue: 'text',
      allowNull: false,
    },
    read: { type: DataTypes.BOOLEAN, defaultValue: false },
    timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    senderId: { type: DataTypes.INTEGER, allowNull: false },
    receiverId: { type: DataTypes.INTEGER, allowNull: true },
    conversationId: { type: DataTypes.INTEGER, allowNull: false },
  }, {
    tableName: 'Messages',
  });

  Message.associate = (models) => {
    Message.belongsTo(models.User, { foreignKey: 'senderId', as: 'sender' });
    Message.belongsTo(models.User, { foreignKey: 'receiverId', as: 'receiver' });
    Message.belongsTo(models.Conversation, { foreignKey: 'conversationId', as: 'Conversation' });

    Message.hasOne(models.Attachment, { foreignKey: 'messageId', as: 'Attachment' });
  };

  return Message;
};
