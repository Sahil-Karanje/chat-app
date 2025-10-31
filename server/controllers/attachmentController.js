import models from '../models/index.js';

export const uploadAttachment = async (req, res) => {
  try {
    const { messageId } = req.body;
    const file = req.file;

    const attachment = await models.Attachment.create({
      url: `/images/${file.filename}`,
      filename: file.originalname,
      MessageId: messageId,
    });

    res.status(201).json({ message: 'Attachment uploaded', attachment });
  } catch (err) {
    res.status(500).json({ error: 'Upload failed', details: err.message });
  }
};
