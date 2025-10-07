import { Router } from 'express';
const router = Router();
import { updateProfile, changePassword, getUserById, deleteAccount } from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.js';

router.put('/profile', authenticate, updateProfile);
router.put('/change-password', authenticate, changePassword);
router.get('/:id', getUserById);
router.delete('/account', authenticate, deleteAccount);

export default router;