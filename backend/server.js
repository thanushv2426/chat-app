const express = require('express');
const cors = require('cors');
require('dotenv').config();
const http = require('http'); // <-- 1. Import http
const { Server } = require('socket.io'); // <-- 2. Import Server from socket.io

const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// This is our main server that will be used by both express and socket.io
const server = http.createServer(app); // <-- 3. Create http server with the express app

// <-- 4. Initialize socket.io and attach it to the server
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000', // The origin of our React app
    methods: ['GET', 'POST'],
  },
});

// Replace the existing io.on('connection', ...) block in backend/server.js

io.on('connection', (socket) => {
  console.log(`A user connected: ${socket.id}`);

  // 1. "setup" event: User joins their personal room
  // The frontend will send this event right after a user logs in.
  socket.on('setup', (userInfo) => {
    socket.join(userInfo._id); // User joins a room named after their own ID
    console.log(`${userInfo.name} has joined their personal room: ${userInfo._id}`);
    socket.emit('connected'); // Acknowledge connection to the client
  });

  // 2. "chat message" event: Handle sending private messages
  socket.on('chat message', async (msg) => {
    try {
      // Create a new message document with the receiver's ID
      const message = new Message({
        senderId: msg.senderId,
        senderName: msg.senderName,
        receiverId: msg.receiverId, // We now know who the message is for
        text: msg.text,
      });

      // Save the message to the database
      const savedMessage = await message.save();

      // Emit the saved message to both the sender's and receiver's personal rooms
      io.to(savedMessage.senderId).to(savedMessage.receiverId).emit('chat message', savedMessage);
      
    } catch (error) {
      console.error('Error saving or sending message:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// ... (rest of the file)

app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.send('Hello! The Chat App API is running.');
});

// <-- 5. Start the server using server.listen, NOT app.listen
server.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});

const Message = require('./models/messageModel');

// In backend/server.js, add these lines:

const messageRoutes = require('./routes/messageRoutes'); // Add this import

// ... (after app.use('/api/users', userRoutes);)

app.use('/api/messages', messageRoutes); // Add this line