export default (sequelize, DataTypes) => {
  const Attachment = sequelize.define('Attachment', {
    url: DataTypes.STRING,
    filename: DataTypes.STRING,
    messageId: { type: DataTypes.INTEGER, allowNull: false },
  }, { tableName: 'Attachments' });

  Attachment.associate = (models) => {
    Attachment.belongsTo(models.Message, {
      foreignKey: 'messageId',
      as: 'Message',
    });
  };

  return Attachment;
};
