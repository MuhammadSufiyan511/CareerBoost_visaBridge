import { Router } from 'express';
const router = Router();
import { register, login, getProfile } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { registerValidator, loginValidator } from '../middleware/validators.js';

router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);
router.get('/profile', authenticate, getProfile);

export default router;