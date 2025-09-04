const express = require('express');
const cors = require('cors');
require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io'); 

const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app); 
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000', 
    methods: ['GET', 'POST'],
  },
});
io.on('connection', (socket) => {
  console.log(`A user connected: ${socket.id}`);
  socket.on('setup', (userInfo) => {
    socket.join(userInfo._id);
    console.log(`${userInfo.name} has joined their personal room: ${userInfo._id}`);
    socket.emit('connected');
  });
  socket.on('chat message', async (msg) => {
    try {
     
      const message = new Message({
        senderId: msg.senderId,
        senderName: msg.senderName,
        receiverId: msg.receiverId,
        text: msg.text,
      });
      const savedMessage = await message.save();
      io.to(savedMessage.senderId).to(savedMessage.receiverId).emit('chat message', savedMessage);
      
    } catch (error) {
      console.error('Error saving or sending message:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.send('Hello! The Chat App API is running.');
});

server.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});

const Message = require('./models/messageModel');
const messageRoutes = require('./routes/messageRoutes'); 

app.use('/api/messages', messageRoutes); 