// 1. Import necessary modules
const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');

// 2. Create an Express app and an HTTP server
const app = express();
app.use(cors()); // Enable CORS for all routes
const server = http.createServer(app);

// 3. Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// 4. Listen for client connections
io.on('connection', (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // Handle a user setting their username
  socket.on('join', (username) => {
    socket.username = username;
    console.log(`${socket.username} has joined the chat`);
    // Broadcast to everyone (except the sender) that a new user has joined
    socket.broadcast.emit('userJoined', { user: socket.username });
  });

  // 5. Listen for a "sendMessage" event from a client
  socket.on('sendMessage', (data) => {
    console.log(`Message from ${data.user}: ${data.message}`);
    socket.broadcast.emit('receiveMessage', data);
  });

  // 6. Listen for a "typing" event
  socket.on('typing', (data) => {
    // Broadcast to everyone except the user who is typing
    socket.broadcast.emit('userTyping', data);
  });

  // Listen for disconnections
  socket.on('disconnect', () => {
    console.log(`User Disconnected: ${socket.id}`);
    // Broadcast that a user has left if they had a username
    if (socket.username) {
      io.emit('userLeft', { user: socket.username });
    }
  });
});

// 7. Start the server
const PORT = 3001;
server.listen(PORT, () => {
  console.log(`SERVER IS RUNNING ON PORT ${PORT}`);
});

