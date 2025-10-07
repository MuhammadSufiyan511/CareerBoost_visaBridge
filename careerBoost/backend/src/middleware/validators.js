import { body, param, query, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export const registerValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('role').isIn(['job_seeker', 'employer']).withMessage('Invalid role'),
  validate
];

export const loginValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate
];

export const createJobValidator = [
  body('title').trim().notEmpty().withMessage('Job title is required'),
  body('description').trim().notEmpty().withMessage('Job description is required'),
  body('jobType').isIn(['full_time', 'part_time', 'contract', 'internship', 'freelance'])
    .withMessage('Invalid job type'),
  body('location').optional().trim(),
  body('isRemote').optional().isBoolean(),
  body('salaryMin').optional().isFloat({ min: 0 }),
  body('salaryMax').optional().isFloat({ min: 0 }),
  validate
];

export const updateJobValidator = [
  param('id').isInt().withMessage('Valid job ID is required'),
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('status').optional().isIn(['active', 'closed', 'draft']),
  validate
];

export const applyJobValidator = [
  param('id').isInt().withMessage('Valid job ID is required'),
  body('coverLetter').optional().trim(),
  body('resumeUrl').optional().isURL(),
  validate
];

export const updateApplicationStatusValidator = [
  param('id').isInt().withMessage('Valid application ID is required'),
  body('status').isIn(['pending', 'reviewed', 'interview', 'accepted', 'rejected'])
    .withMessage('Invalid status'),
  validate
];

export const jobQueryValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().trim(),
  query('location').optional().trim(),
  query('jobType').optional().isIn(['full_time', 'part_time', 'contract', 'internship', 'freelance']),
  query('isRemote').optional().isBoolean(),
  validate
];

export default {
  registerValidator,
  loginValidator,
  createJobValidator,
  updateJobValidator,
  applyJobValidator,
  updateApplicationStatusValidator,
  jobQueryValidator
};