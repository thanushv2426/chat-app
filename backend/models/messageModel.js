// backend/models/messageModel.js

const mongoose = require('mongoose');

const messageSchema = mongoose.Schema(
  {
    senderId: { type: String, required: true },
    senderName: { type: String, required: true },
    receiverId: { type: String, required: true }, // <-- ADD THIS LINE
    text: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;