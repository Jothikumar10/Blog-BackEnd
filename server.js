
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
      // Allow requests without an origin (Postman, server-to-server, etc.)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked CORS origin:", origin);

      return callback(new Error("Not allowed by CORS"));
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
// MIDDLEWARE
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
// MAIN ROUTE
// ------------------------------------

app.get("/", (req, res) => {
  res.status(200).send("BlogSphere Backend is running!");
});

// ------------------------------------
// API HEALTH CHECK
// ------------------------------------

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "BlogSphere API is working",
  });
});

// ------------------------------------
// AUTHENTICATION ROUTES
// ------------------------------------

app.use("/api/auth", authRoutes);

// ------------------------------------
// BLOG ROUTES
// ------------------------------------

app.use("/api/blogs", blogRoutes);

// ------------------------------------
// 404 - ROUTE NOT FOUND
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

  res.status(error.status || 500).json({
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

    // Check database connection
    try {
      const connected = await checkDatabaseConnection();

      if (connected) {
        console.log("MySQL / TiDB database connected successfully!");
      } else {
        console.error(
          "WARNING: Server is running, but database is unavailable."
        );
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
