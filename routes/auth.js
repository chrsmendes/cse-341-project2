const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const TOKEN_EXPIRATION = process.env.JWT_EXPIRES_IN || '1h';
const isGitHubConfigured = Boolean(
  process.env.GITHUB_CLIENT_ID &&
  process.env.GITHUB_CLIENT_SECRET &&
  process.env.GITHUB_CALLBACK_URL
);

const signToken = (user) => jwt.sign({
  id: user._id,
  email: user.email,
  name: user.name
}, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRATION });

router.post('/register', async (req, res) => {
  /* #swagger.tags = ['Auth']
     #swagger.description = 'Register a new user account.'
     #swagger.parameters['body'] = {
       in: 'body',
       required: true,
       schema: {
         $name: 'John Doe',
         $email: 'john@example.com',
         $password: 'Password123!'
       }
     }
     #swagger.responses[201] = { description: 'User registered successfully' }
     #swagger.responses[400] = { description: 'Validation error' }
  */
  const { name, email, password } = req.body;

  if (!name || typeof name !== 'string') {
    return res.status(400).json({ message: 'Name is required and must be a string' });
  }
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ message: 'Email is required and must be a string' });
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'Password is required and must be at least 8 characters long' });
  }

  try {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      passwordHash,
      provider: 'local'
    });

    const token = signToken(user);
    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  /* #swagger.tags = ['Auth']
     #swagger.description = 'Authenticate a user with email and password.'
     #swagger.parameters['body'] = {
       in: 'body',
       required: true,
       schema: {
         $email: 'john@example.com',
         $password: 'Password123!'
       }
     }
     #swagger.responses[200] = { description: 'Login successful' }
     #swagger.responses[401] = { description: 'Invalid credentials' }
  */
  const { email, password } = req.body;

  if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user);
    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/logout', (req, res) => {
  /* #swagger.tags = ['Auth']
     #swagger.description = 'Logout the current user by invalidating the client token.'
     #swagger.responses[200] = { description: 'Logout acknowledged' }
  */
  req.logout?.();
  req.session?.destroy?.(() => {});
  return res.json({ message: 'Logout successful. Please discard your token on the client.' });
});

router.get('/profile', authMiddleware, async (req, res) => {
  /* #swagger.tags = ['Auth']
     #swagger.security = [{ BearerAuth: [] }]
     #swagger.description = 'Get the authenticated user profile.'
     #swagger.responses[200] = { description: 'Profile retrieved successfully' }
     #swagger.responses[401] = { description: 'Unauthorized' }
  */
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/github', (req, res, next) => {
  /* #swagger.tags = ['Auth']
     #swagger.description = 'Initiate GitHub OAuth flow.'
     #swagger.responses[302] = { description: 'Redirect to GitHub for authentication' }
     #swagger.responses[503] = { description: 'GitHub OAuth not configured' }
  */
  if (!isGitHubConfigured) {
    return res.status(503).json({ message: 'GitHub OAuth is not configured on this server.' });
  }

  passport.authenticate('github', { scope: ['user:email'] })(req, res, next);
});

router.get('/github/callback', (req, res, next) => {
  /* #swagger.tags = ['Auth']
     #swagger.description = 'Handle GitHub OAuth callback and exchange code for JWT.'
     #swagger.responses[200] = { description: 'GitHub authentication succeeded' }
     #swagger.responses[401] = { description: 'GitHub authentication failed' }
     #swagger.responses[503] = { description: 'GitHub OAuth not configured' }
  */
  if (!isGitHubConfigured) {
    return res.status(503).json({ message: 'GitHub OAuth is not configured on this server.' });
  }

  passport.authenticate('github', { session: false }, (err, user, info) => {
    if (err) {
      console.error('GitHub OAuth error:', err);
    }
    if (!user) {
      console.warn('GitHub OAuth failed. Info:', info);
    }
    if (err || !user) {
      return res.status(401).json({ message: 'GitHub authentication failed' });
    }

    console.log('GitHub OAuth success:', {
      id: user._id?.toString?.(),
      name: user.name,
      email: user.email,
      provider: user.provider
    });

    const token = signToken(user);
    return res.json({
      message: 'GitHub login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  })(req, res, next);
});

module.exports = router;
