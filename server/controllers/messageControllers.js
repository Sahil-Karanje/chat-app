import models from "../models/index.js";

export const getMessagesByConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await models.Message.findAll({
      where: { conversationId },
      order: [["timestamp", "ASC"]],
      include: [
        {
          model: models.User,
          as: "sender",
          attributes: ["id", "username", "profile_pic"],
        },
        {
          model: models.User,
          as: "receiver",
          attributes: ["id", "username", "profile_pic"],
        },
      ],
    });

    res.json(messages);
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to fetch messages", details: err.message });
  }
};

export const markMessageAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await models.Message.update({ read: true }, { where: { id } });
    res.json({ message: "Message marked as read" });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to update message", details: err.message });
  }
};

export const uploadFile = async (req, res) => {
  try {
    const { senderId, receiverId, conversationId } = req.body;
    const fileUrl = `/files/${req.file.filename}`;

    const message = await models.Message.create({
      senderId,
      receiverId,
      conversationId,
      content: fileUrl, // store file path as content
      type: "file", // add a type column to Message model
    });

    res.json(message);
  } catch (err) {
    res.status(500).json({ error: "Upload failed", details: err.message });
  }
};
