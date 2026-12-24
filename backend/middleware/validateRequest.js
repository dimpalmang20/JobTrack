import { validationResult } from 'express-validator';

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      message: 'Please check the submitted information.',
      errors: result.array().map((issue) => issue.msg)
    });
  }
  return next();
}
