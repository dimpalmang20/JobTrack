import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email });
const createToken = (user) =>
  jwt.sign({ sub: user._id.toString(), version: user.tokenVersion ?? 0 }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const checkValidation = (req) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const error = new Error(result.array()[0].msg);
    error.status = 400;
    throw error;
  }
};

export const register = asyncHandler(async (req, res) => {
  checkValidation(req);
  const { name, email, password } = req.body;
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: 'An account with this email already exists.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  return res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  checkValidation(req);
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +tokenVersion');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  return res.json({ token: createToken(user), user: publicUser(user) });
});

export const me = (req, res) => res.json({ user: publicUser(req.user) });

export const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 80 }),
  body('email').trim().normalizeEmail().isEmail().withMessage('Enter a valid email address.').isLength({ max: 254 }),
  body('password').isString().isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters.')
];
export const loginRules = [
  body('email').trim().normalizeEmail().isEmail().withMessage('Enter a valid email address.'),
  body('password').isString().notEmpty().withMessage('Password is required.')
];
