// backend/routes/messageRoutes.js
const express = require('express');
const Message = require('../models/messageModel');
const { protect } = require('../middleware/authMiddleware'); // We need to protect this route
const router = express.Router();

// GET /api/messages/:userId - Fetches all messages between the logged-in user and :userId
router.get('/:userId', protect, async (req, res) => {
  try {
    const messages = await Message.find({
      // Find messages where the sender/receiver matches the two users
      $or: [
        { senderId: req.user.id, receiverId: req.params.userId },
        { senderId: req.params.userId, receiverId: req.user.id },
      ],
    }).sort({ createdAt: 1 }); // Sort by creation time

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;