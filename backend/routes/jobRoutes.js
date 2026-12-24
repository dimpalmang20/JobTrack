import { Router } from 'express';
import { createJob, deleteJob, getJob, listJobs, updateJob, updateJobStatus } from '../controllers/jobController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { idParam, jobRules, listRules } from '../utils/validators.js';
import { body } from 'express-validator';
import { JOB_STATUSES } from '../models/Job.js';

const router = Router();
router.use(protect);
router.get('/', listRules, validateRequest, listJobs);
router.post('/', jobRules, validateRequest, createJob);
router.get('/:id', idParam, validateRequest, getJob);
router.put('/:id', idParam, jobRules, validateRequest, updateJob);
router.patch('/:id/status', idParam, body('status').isIn(JOB_STATUSES).withMessage('Choose a valid status.'), validateRequest, updateJobStatus);
router.delete('/:id', idParam, validateRequest, deleteJob);
export default router;
