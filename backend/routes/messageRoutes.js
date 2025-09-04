const express = require('express');
const Message = require('../models/messageModel');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/:userId', protect, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { senderId: req.user.id, receiverId: req.params.userId },
        { senderId: req.params.userId, receiverId: req.user.id },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

router.delete('/:userId', protect, async (req, res) => {
  try {
    await Message.deleteMany({
      $or: [
        { senderId: req.user.id, receiverId: req.params.userId },
        { senderId: req.params.userId, receiverId: req.user.id },
      ],
    });
    res.status(200).json({ message: 'Chat history deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});


module.exports = router;
