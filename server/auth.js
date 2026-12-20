import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { authenticate } from './access.js';
import User from './User.js';

const router = Router();

function issueToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET must be configured.');
  return jwt.sign({ sub: user.id }, secret, { expiresIn: '8h' });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

router.post('/register', async (request, response) => {
  const { name, email, password } = request.body ?? {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim()) {
    return response.status(400).json({ message: 'Name and email are required.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return response.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return response.status(400).json({ message: 'Password must be at least 8 characters.' });
  }

  try {
    await User.create({ name, email: normalizedEmail, password });
    return response.status(202).json({ message: 'If the account can be created, you can sign in.' });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(202).json({ message: 'If the account can be created, you can sign in.' });
    }
    throw error;
  }
});

router.post('/login', async (request, response) => {
  const { email, password } = request.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return response.status(400).json({ message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !user.active || !(await user.comparePassword(password))) {
    return response.status(401).json({ message: 'Invalid email or password.' });
  }

  return response.json({ token: issueToken(user), user: publicUser(user) });
});

router.get('/me', authenticate, (request, response) => {
  return response.json({ user: publicUser(request.user) });
});

export default router;
