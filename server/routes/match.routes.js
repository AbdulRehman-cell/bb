const express = require('express');
const router = express.Router();
const Match = require('../models/Match');

// Utility function to validate ObjectId format (MongoDB)
const isValidId = id => /^[a-f\d]{24}$/i.test(id);

// GET /api/matches - List all matches
router.get('/', async (req, res) => {
  try {
    const matches = await Match.find().sort({ matchedAt: -1 });
    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// GET /api/matches/:id - Get a match by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const match = await Match.findById(id);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json(match);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch match' });
  }
});

// POST /api/matches - Create a new match
router.post('/', async (req, res) => {
  const { userA, userB, matchedAt } = req.body;

  if (
    typeof userA !== 'string' ||
    typeof userB !== 'string' ||
    !userA.trim() ||
    !userB.trim() ||
    userA === userB
  ) {
    return res.status(400).json({ error: 'Invalid user IDs for match' });
  }

  try {
    const match = new Match({
      userA,
      userB,
      matchedAt: matchedAt ? new Date(matchedAt) : new Date(),
    });
    await match.save();
    res.status(201).json(match);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create match' });
  }
});

// PUT /api/matches/:id - Update a match
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) return res.status(400).json({ error: 'Invalid ID' });

  const { userA, userB, matchedAt } = req.body;
  const updates = {};

  if (userA) {
    if (typeof userA !== 'string' || !userA.trim()) {
      return res.status(400).json({ error: 'Invalid userA' });
    }
    updates.userA = userA;
  }
  if (userB) {
    if (typeof userB !== 'string' || !userB.trim()) {
      return res.status(400).json({ error: 'Invalid userB' });
    }
    updates.userB = userB;
  }
  if (updates.userA === updates.userB) {
    return res.status(400).json({ error: 'userA and userB cannot be the same' });
  }
  if (matchedAt) {
    const date = new Date(matchedAt);
    if (isNaN(date.getTime())) return res.status(400).json({ error: 'Invalid matchedAt date' });
    updates.matchedAt = date;
  }

  try {
    const match = await Match.findByIdAndUpdate(id, updates, { new: true });
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json(match);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update match' });
  }
});

// DELETE /api/matches/:id - Delete a match
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const match = await Match.findByIdAndDelete(id);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json({ message: 'Match deleted', match });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete match' });
  }
});

module.exports = router;