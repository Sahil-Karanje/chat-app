import express from 'express';
import { getUserById, updateUserStatus, searchUsers } from '../controllers/userControllers.js';

const router = express.Router();

router.get('/search', searchUsers);
router.get('/:id', getUserById);
router.put('/:id/status', updateUserStatus);

export default router;
