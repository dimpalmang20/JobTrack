import { Router } from 'express';
import { changePassword, getProfile, passwordRules, profileRules, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();
router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', profileRules, validateRequest, updateProfile);
router.patch('/change-password', passwordRules, validateRequest, changePassword);
export default router;
