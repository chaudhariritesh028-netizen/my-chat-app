const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let onlineUsers = 0;

io.on("connection", (socket) => {
  onlineUsers++;
  io.emit("user count", onlineUsers);
  console.log(`User connected. Total online: ${onlineUsers}`);

  socket.on("user joined", (username) => {
    socket.username = username;
    io.emit("chat message", {
      type: "system",
      message: `${username} joined the chat 👋`
    });
  });

  socket.on("chat message", (data) => {
    io.emit("chat message", data);
  });

  socket.on("disconnect", () => {
    onlineUsers--;
    io.emit("user count", onlineUsers);
    
    if (socket.username) {
      io.emit("chat message", {
        type: "system",
        message: `${socket.username} left the chat 👋`
      });
    }
    
    console.log(`User disconnected. Total online: ${onlineUsers}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
