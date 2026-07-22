const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

// GET /api/messages — list all messages, optional filter by senderId/receiverId
router.get('/', async (req, res) => {
  try {
    const { senderId, receiverId } = req.query;
    const filter = {};
    if (senderId) filter.senderId = senderId;
    if (receiverId) filter.receiverId = receiverId;
    const messages = await Message.find(filter).sort({ sentAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages.' });
  }
});

// GET /api/messages/:id — get a specific message
router.get('/:id', async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ error: 'Message not found.' });
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch message.' });
  }
});

// POST /api/messages — create a new message
router.post('/', async (req, res) => {
  try {
    const { senderId, receiverId, body, sentAt } = req.body;

    if (!senderId || !receiverId || !body) {
      return res.status(400).json({ error: 'senderId, receiverId, and body are required.' });
    }
    const message = new Message({
      senderId: senderId,
      receiverId: receiverId,
      body: body,
      sentAt: sentAt || new Date()
    });
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create message.' });
  }
});

// PUT /api/messages/:id — update a message
router.put('/:id', async (req, res) => {
  try {
    const { senderId, receiverId, body, sentAt } = req.body;
    const update = {};
    if (senderId) update.senderId = senderId;
    if (receiverId) update.receiverId = receiverId;
    if (body) update.body = body;
    if (sentAt) update.sentAt = sentAt;

    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!message) return res.status(404).json({ error: 'Message not found.' });
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update message.' });
  }
});

// DELETE /api/messages/:id — delete a message
router.delete('/:id', async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ error: 'Message not found.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete message.' });
  }
});

module.exports = router;