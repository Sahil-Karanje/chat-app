import express from "express";
import {
  startConversation,
  getUserConversations,
  getConversationById
} from "../controllers/conversationController.js";

const router = express.Router();

router.post('/start', startConversation);
router.get('/user/:userId', getUserConversations);
router.get('/:conversationId', getConversationById);

export default router;
