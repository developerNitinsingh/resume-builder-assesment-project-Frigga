import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

const startHttpServer = () =>
  new Promise((resolve, reject) => {
    const server = app.listen(port);
    const handleStartupError = (error) => {
      server.removeListener("listening", handleListening);
      reject(error);
    };
    const handleListening = () => {
      server.removeListener("error", handleStartupError);
      server.on("error", (error) => {
        console.error("HTTP server error:", error.message);
        process.exitCode = 1;
        server.close();
      });
      resolve(server);
    };

    server.once("error", handleStartupError);
    server.once("listening", handleListening);
  });

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});
app.use(errorHandler);

try {
  await connectDB();
  await startHttpServer();
  console.log(`Server listening on port ${port}`);
} catch (error) {
  console.error("Failed to start server:", error.message);
  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    console.error("Failed to close MongoDB connection:", disconnectError.message);
  }
  process.exitCode = 1;
}
