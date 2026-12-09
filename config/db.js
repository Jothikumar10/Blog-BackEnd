
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// Validate required environment variables
const requiredVariables = [
  "DB_HOST",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
];

const missingVariables = requiredVariables.filter(
  (key) => !process.env[key]?.trim()
);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing database environment variables: ${missingVariables.join(", ")}`
  );
}

// TiDB Cloud MySQL connection pool
const db = mysql.createPool({
  host: process.env.DB_HOST.trim(),
  user: process.env.DB_USER.trim(),
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME.trim(),

  port: Number(process.env.DB_PORT) || 4000,

  // Secure TLS connection
  ssl: {
    minVersion: "TLSv1.2",
  },

  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 5,
  idleTimeout: 60000,
  queueLimit: 0,
  connectTimeout: 20000,
});

// Test database connection
export const checkDatabaseConnection = async () => {
  let connection;

  try {
    connection = await db.getConnection();

    console.log("MySQL / TiDB database connected successfully!");

    return true;
  } catch (error) {
    console.error("Database connection failed!");
    console.error("Message:", error.message);
    console.error("Code:", error.code);
    console.error("Error number:", error.errno);
    console.error("SQL state:", error.sqlState);

    return false;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

export default db;
