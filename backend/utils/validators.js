import { body, param, query } from 'express-validator';
import { EMPLOYMENT_TYPES, JOB_STATUSES, WORK_MODES } from '../models/Job.js';

export const idParam = [param('id').isMongoId().withMessage('Invalid record ID.')];
export const jobRules = [
  body('companyName').trim().notEmpty().withMessage('Company name is required.').isLength({ max: 120 }),
  body('jobTitle').trim().notEmpty().withMessage('Job title is required.').isLength({ max: 120 }),
  body('description').optional().isString().isLength({ max: 10000 }),
  body('location').optional().isString().isLength({ max: 120 }),
  body('employmentType').optional().isIn(EMPLOYMENT_TYPES),
  body('workMode').optional().isIn(WORK_MODES),
  body('salary').optional().isString().isLength({ max: 100 }),
  body('applicationDate').optional().isISO8601().withMessage('Application date must be valid.'),
  body('source').optional().isString().isLength({ max: 120 }),
  body('status').optional().isIn(JOB_STATUSES),
  body('interviewDate').optional({ values: 'null' }).isISO8601().withMessage('Interview date must be valid.'),
  body('jobUrl').optional({ values: 'falsy' }).isURL({ require_protocol: true }).withMessage('Job URL must include http:// or https://.'),
  body('notes').optional().isString().isLength({ max: 5000 })
];
export const listRules = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(JOB_STATUSES),
  query('employmentType').optional().isIn(EMPLOYMENT_TYPES),
  query('search').optional().isString().isLength({ max: 120 }),
  query('sort').optional().isIn(['newest', 'oldest'])
];
