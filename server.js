
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

import { checkDatabaseConnection } from "./config/db.js";
import blogRoutes from "./routes/blogRoutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();

// ------------------------------------
// SERVER CONFIGURATION
// ------------------------------------

const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

// ------------------------------------
// CORS CONFIGURATION
// ------------------------------------

const allowedOrigins = [
  "http://localhost:5173",
  "https://blog-frontend-2-uvr8.onrender.com",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked CORS origin:", origin);

      // Do not throw an Express error for a disallowed origin
      return callback(null, false);
    },
    credentials: true,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ------------------------------------
// BODY PARSING MIDDLEWARE
// ------------------------------------

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ------------------------------------
// STATIC FILES - UPLOADED IMAGES
// ------------------------------------

app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

// ------------------------------------
// HEALTH CHECK ROUTES
// ------------------------------------

app.get("/", (req, res) => {
  res.status(200).send("BlogSphere Backend is running!");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "BlogSphere API is working",
  });
});

// ------------------------------------
// API ROUTES
// ------------------------------------

app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);

// ------------------------------------
// 404 HANDLER
// ------------------------------------

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// ------------------------------------
// GLOBAL ERROR HANDLER
// ------------------------------------

app.use((error, req, res, next) => {
  console.error("Server Error:", error);

  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "Image size must not exceed 5 MB",
    });
  }

  return res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal server error",
  });
});

// ------------------------------------
// START SERVER
// ------------------------------------

const startServer = () => {
  const server = app.listen(PORT, HOST, async () => {
    console.log("------------------------------------");
    console.log("BlogSphere backend started!");
    console.log(`Server: http://${HOST}:${PORT}`);
    console.log("------------------------------------");

    try {
      const connected = await checkDatabaseConnection();

      if (connected) {
        console.log("MySQL / TiDB database connected successfully!");
      } else {
        console.error("WARNING: Database connection failed.");
      }
    } catch (error) {
      console.error("Database connection error:", error.message);
    }
  });

  server.on("error", (error) => {
    console.error("HTTP server startup failed:", error);
    process.exit(1);
  });
};

startServer();
