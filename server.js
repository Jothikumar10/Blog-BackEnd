
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

import db from "./config/db.js";
import blogRoutes from "./routes/blogRoutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL
      ? process.env.CLIENT_URL.split(",").map((url) => url.trim())
      : "http://localhost:5173",
    credentials: true,
  })
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

// Main health check
app.get("/", (req, res) => {
  res.status(200).send("BlogSphere Backend is running!");
});

// API health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "BlogSphere API is working",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Blog routes
app.use("/api/blogs", blogRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error("Server Error:", error);

  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "Image size must not exceed 5 MB",
    });
  }

  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal server error",
  });
});

// Render port configuration
const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

// Start server after checking database connection
const startServer = async () => {
  try {
    const connection = await db.getConnection();

    console.log("MySQL database connected successfully!");

    connection.release();

    app.listen(PORT, HOST, () => {
      console.log(
        `BlogSphere server running on ${HOST}:${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "MySQL connection failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();
