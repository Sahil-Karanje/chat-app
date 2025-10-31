import express from 'express';
import { getMessagesByConversation, markMessageAsRead, uploadFile } from '../controllers/messageControllers.js';
import { upload } from '../middlewares/upload.js';

const router = express.Router();

router.post('/upload', upload.single('file'), uploadFile);
router.get('/:conversationId', getMessagesByConversation);
router.put('/:id/read', markMessageAsRead);

export default router;
