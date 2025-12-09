import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { errorMiddleware } from "./middlewares/error.js";
import reservationRouter from "./routes/reservationRoute.js";
import { dbConnection } from "./database/dbConnection.js";
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();

// Load config.env relative to this file so starting from another CWD still works
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, 'config.env') });

// Configure CORS to allow the frontend origin and preflight requests
const FRONTEND_ORIGIN = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    methods: ["GET", "POST", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Ensure preflight requests are handled for all routes
app.options("*", cors({ origin: FRONTEND_ORIGIN, credentials: true }));

// Simple request logger to help debugging network issues
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/reservation", reservationRouter);

// Health endpoint for quick fetch checks
app.get("/api/health", (req, res) => {
  return res.status(200).json({ success: true, message: "OK" });
});

app.get("/", (req, res, next) => {
  return res.status(200).json({
    success: true,
    message: "HELLO WORLD AGAIN",
  });
});

dbConnection();

app.use(errorMiddleware);

// If this file is executed directly (node app.js or nodemon app.js), start the server here
if (process.argv[1] === __filename) {
  const PORT = process.env.PORT || 4000;
  console.log(`Starting server from app.js on port ${PORT}`);
  app.listen(PORT, () => {
    console.log(`(app.js) SERVER HAS STARTED AT PORT ${PORT}`);
  });
}

export default app;
