import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./Config/mongodb.js";
import userRouter from "./routes/user.routes.js";
import imgRouter from "./routes/img.routes.js";

const PORT = process.env.PORT || 5000;
const app = express();

// ✅ Middleware
app.use(
  cors({
    origin: [
      "https://genai04.netlify.app", // Production frontend
      "http://localhost:5173"        // Local development
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  })
);
app.use(express.json({ limit: "10mb" })); // Handle large payloads for images

// ✅ Request logging middleware
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  if (req.path.includes('/api/user/login') || req.path.includes('/api/user/register')) {
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
  }
  next();
});

// ✅ Connect to MongoDB and start server
const startServer = async () => {
  try {
    await connectDB();

    // ✅ Routes
    app.use("/api/user", userRouter);
    app.use("/api/image", imgRouter);

    // ✅ Root route
    app.get("/", (req, res) => {
      res.send("✅ Backend is running...");
    });

    // ✅ 404 handler
    app.use((req, res) => {
      res.status(404).json({ message: "Route not found" });
    });

    // ✅ Global error handler
    app.use((err, req, res, next) => {
      console.error("🔥 Server Error:", err.stack);
      res.status(500).json({ message: "Internal server error" });
    });

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
