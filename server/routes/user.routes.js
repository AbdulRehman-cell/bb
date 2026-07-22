const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/users - List all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

// GET /api/users/:id - Get a single user by ID
router.get('/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user.' });
  }
});

// POST /api/users - Create a new user
router.post('/', async (req, res) => {
  try {
    const {
      fullName,
      email,
      passwordHash,
      bio,
      avatarUrl,
      location,
      isAdmin
    } = req.body;

    if (
      typeof fullName !== 'string' ||
      typeof email !== 'string' ||
      typeof passwordHash !== 'string'
    ) {
      return res.status(400).json({ error: 'Full name, email, and password are required.' });
    }

    // Check for existing email
    const emailUsed = await User.findOne({ email });
    if (emailUsed) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const newUser = new User({
      fullName,
      email,
      passwordHash,
      bio: bio || '',
      avatarUrl: avatarUrl || '',
      location: location || '',
      isAdmin: !!isAdmin,
      createdAt: new Date()
    });

    await newUser.save();
    res.status(201).json(newUser);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create user.' });
  }
});

// PUT /api/users/:id - Update a user
router.put('/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }

    const {
      fullName,
      email,
      passwordHash,
      bio,
      avatarUrl,
      location,
      isAdmin
    } = req.body;

    const update = {};
    if (typeof fullName === 'string') update.fullName = fullName;
    if (typeof email === 'string') update.email = email;
    if (typeof passwordHash === 'string') update.passwordHash = passwordHash;
    if (typeof bio === 'string') update.bio = bio;
    if (typeof avatarUrl === 'string') update.avatarUrl = avatarUrl;
    if (typeof location === 'string') update.location = location;
    if (typeof isAdmin === 'boolean') update.isAdmin = isAdmin;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    
    // If email is changing, check for collision
    if (update.email && update.email !== user.email) {
      const emailUsed = await User.findOne({ email: update.email });
      if (emailUsed) {
        return res.status(400).json({ error: 'Email already registered.' });
      }
    }

    Object.assign(user, update);
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user.' });
  }
});

// DELETE /api/users/:id - Delete a user
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }
    const user = await User.findByIdAndDelete(userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user.' });
  }
});

module.exports = router;