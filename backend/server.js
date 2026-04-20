import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";

// socket
import { initSocket } from "./sockets/socket.js";

// routes
import authRoutes from "./routes/authRoutes.js";
import integrationRoutes from "./routes/integrationRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import mappingRoutes from "./routes/mappingRoutes.js";
import processRoutes from "./routes/processRoutes.js";
import logRoutes from "./routes/logRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import ruleRoutes from "./routes/ruleRoutes.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// 🔥 PORT FIX
const PORT = process.env.PORT || 5000;

// 🔥 CORS FIX
app.use(cors({
  origin: "*",
}));

app.use(express.json());

// routes
app.use("/api/auth", authRoutes);
app.use("/api/integrations", integrationRoutes);
app.use("/api/test", testRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/mappings", mappingRoutes);
app.use("/api/process", processRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/rules", ruleRoutes);

// test
app.get("/", (req, res) => {
  res.send("API Running...");
});

// DB connect
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");

    // socket init
    initSocket(server);

    server.listen(PORT, () =>
      console.log(`Server running on port ${PORT}`)
    );
  })
  .catch(err => console.log(err));