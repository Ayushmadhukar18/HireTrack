import { signToken } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const authResponse = (user) => ({ token: signToken(user._id), user });

export async function register(req, res) {
  const { name, email, password } = req.valid.body;
  if (await User.exists({ email })) throw ApiError.conflict('An account with this email already exists');

  const user = await User.create({ name, email, password });
  res.status(201).json(authResponse(user));
}

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ email }).select('+password');

  // Same message for unknown email and wrong password, so emails can't be enumerated.
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  res.json(authResponse(user));
}

export function me(req, res) {
  res.json({ user: req.user });
}

export async function updateMe(req, res) {
  Object.assign(req.user, req.valid.body);
  await req.user.save();
  res.json({ user: req.user });
}
