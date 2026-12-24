import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const userView = (user) => ({ id: user._id, name: user.name, email: user.email });
function validate(req, res) {
  const result = validationResult(req);
  if (result.isEmpty()) return true;
  res.status(400).json({ message: result.array()[0].msg });
  return false;
}

export const getProfile = (req, res) => res.json({ user: userView(req.user) });

export const updateProfile = asyncHandler(async (req, res) => {
  if (!validate(req, res)) return;
  const email = req.body.email.toLowerCase();
  const conflict = await User.exists({ email, _id: { $ne: req.user._id } });
  if (conflict) return res.status(409).json({ message: 'That email is already in use.' });
  req.user.name = req.body.name.trim();
  req.user.email = email;
  await req.user.save();
  return res.json({ user: userView(req.user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  if (!validate(req, res)) return;
  const user = await User.findById(req.user._id).select('+password +tokenVersion');
  if (!(await bcrypt.compare(req.body.currentPassword, user.password))) {
    return res.status(400).json({ message: 'Your current password is incorrect.' });
  }
  user.password = await bcrypt.hash(req.body.newPassword, 12);
  user.tokenVersion += 1;
  await user.save();
  return res.json({ message: 'Password updated. Please sign in again.' });
});

export const profileRules = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 80 }),
  body('email').trim().normalizeEmail().isEmail().withMessage('Enter a valid email address.')
];
export const passwordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required.'),
  body('newPassword').isString().isLength({ min: 8, max: 128 }).withMessage('New password must be at least 8 characters.')
];
