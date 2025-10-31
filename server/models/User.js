export default (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    username: { type: DataTypes.STRING, unique: true, allowNull: false },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    profile_pic: { type: DataTypes.STRING, allowNull: true },
    status: { type: DataTypes.STRING, defaultValue: 'offline' },
    lastSeen: { type: DataTypes.DATE, allowNull: true },
  }, { tableName: 'Users' });

  User.associate = (models) => {
    User.hasMany(models.Message, { foreignKey: 'senderId', as: 'sentMessages' });
    User.hasMany(models.Message, { foreignKey: 'receiverId', as: 'receivedMessages' });

    User.hasMany(models.Participant, { foreignKey: 'userId', as: 'Participants' });

    User.belongsToMany(models.Conversation, {
      through: models.Participant,
      foreignKey: 'userId',
      otherKey: 'conversationId',
      as: 'Conversations',
    });
  };

  return User;
};
