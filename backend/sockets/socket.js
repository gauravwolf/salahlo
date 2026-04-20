import { Server } from "socket.io";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*"
    }
  });

  io.on("connection", (socket) => {
    console.log("🟢 Client connected:", socket.id);
  });
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket not initialized");
  }

  socket.on("lead_done", (data) => {
  setStats(prev => ({
    ...prev,
    total: prev.total + 1
  }));

  // 🔥 update user usage locally
  const user = JSON.parse(localStorage.getItem("user"));
  user.leadsUsed += 1;
  localStorage.setItem("user", JSON.stringify(user));
});
  return io;
};