import { Router } from 'express';
import { dashboardAnalytics, dashboardStats } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/stats', dashboardStats);
router.get('/analytics', dashboardAnalytics);
export default router;
