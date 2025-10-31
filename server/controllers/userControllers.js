import models from '../models/index.js';

export const getUserById = async (req, res) => {
  try {
    const user = await models.User.findByPk(req.params.id, {
      attributes: ['id', 'username', 'email', 'profile_pic', 'status', 'lastSeen'],
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user', details: err.message });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { status, lastSeen } = req.body;
    await models.User.update({ status, lastSeen }, { where: { id: req.params.id } });
    res.json({ message: 'User status updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status', details: err.message });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    const users = await models.User.findAll({
      where: {
        username: { [models.Sequelize.Op.iLike]: `%${q}%` },
      },
      attributes: ['id', 'username', 'profile_pic'],
    });

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to search users', details: err.message });
  }
};
