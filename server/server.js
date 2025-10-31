import { createServer } from "node:http";
import express from "express";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
import os from "os";

import models from "./models/index.js";
import authRoutes from "./routes/authRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import path from "node:path";
import { fileURLToPath } from "url";

dotenv.config();

const PORT = process.env.PORT || 5000;
const app = express();
const server = createServer(app);

// 🔹 CORS for LAN access
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/files", express.static(path.join(__dirname, "uploads")));

// 🔹 Routes
app.use("/api/auth", authRoutes);
app.use("/api/conversation", conversationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);

// 🔹 Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("🟢 Socket connected:", socket.id);

  socket.on("join", (userId) => {
    socket.join(userId.toString());
    console.log(`User ${userId} joined personal room`);
  });

  socket.on("join_conversation", (conversationId) => {
    const room = `conversation_${conversationId}`;
    socket.join(room);
    console.log(`Socket ${socket.id} joined ${room}`);
  });

  socket.on("send_message", async (msg) => {
    const { senderId, receiverId, content, conversationId } = msg;
    const room = `conversation_${conversationId}`;

    if (!senderId || !receiverId || !content || !conversationId) {
      console.warn("⚠️ Incomplete message payload:", msg);
      return;
    }

    try {
      const message = await models.Message.create({
        senderId,
        receiverId,
        content,
        conversationId,
      });

      io.to(room).emit("receive_message", {
        id: message.id,
        senderId,
        receiverId,
        content,
        conversationId,
        timestamp: message.timestamp,
      });

      console.log(`💬 Message saved & broadcasted in ${room}`);
    } catch (err) {
      console.error("❌ Failed to save message:", err.message);
    }
  });

  socket.on("typing", ({ userName, conversationId }) => {
    io.to(`conversation_${conversationId}`).emit("typing", userName);
  });

  socket.on("stopTyping", ({ userName, conversationId }) => {
    io.to(`conversation_${conversationId}`).emit("stopTyping", userName);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Socket disconnected:", socket.id);
  });
});

// 🔹 Get LAN IP for logging
const getLocalIP = () => {
  const interfaces = os.networkInterfaces();
  for (const name in interfaces) {
    for (const iface of interfaces[name]) {
      if (
        iface.family === "IPv4" &&
        !iface.internal &&
        iface.address.startsWith("192.")
      ) {
        return iface.address;
      }
    }
  }
  return "localhost";
};

// 🔹 Start server
const startServer = async () => {
  try {
    await models.sequelize.authenticate();
    console.log("✅ PostgreSQL connected via Sequelize");

    await models.sequelize.sync();
    console.log("✅ Models synchronized");

    server.listen(PORT, "0.0.0.0", () => {
      const ip = getLocalIP();
      console.log(`🚀 Server running at http://${ip}:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Database connection failed:", err);
    process.exit(1);
  }
};

startServer();
