const dotenv = require("dotenv");
const http = require("http");
const socketIo = require("socket.io");
const setupChatSocket = require("./socket/chatSocket");
const { app } = require("./app");

dotenv.config();

const server = http.createServer(app);

if (process.env.ENABLE_SOCKETS === "true") {
  const io = socketIo(server, {
    cors: {
      origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });
  app.set("io", io);
  setupChatSocket(io);
}

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
