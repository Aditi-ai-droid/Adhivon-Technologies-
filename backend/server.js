
require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { connectDB, isDatabaseConnected } = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_DIRECTORY = path.join(__dirname, "..");
const DATABASE_RETRY_DELAY_MS = 30000;

// The current frontend contains inline scripts, so allow them while it is
// served by this application. Move those scripts into external files before
// tightening this policy for production.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      scriptSrc: ["'self'", "'unsafe-inline'"]
    }
  }
}));
app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      success: false,
      message: "Request body must be valid JSON"
    });
  }

  next(error);
});

app.get("/api/health", (req, res) => {
  const databaseConnected = isDatabaseConnected();

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    database: databaseConnected ? "connected" : "unavailable"
  });
});

app.use("/api/auth", (req, res, next) => {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      success: false,
      message: "Database is temporarily unavailable. Please try again shortly."
    });
  }

  next();
});

app.use("/api/auth", authRoutes);

// Serve the frontend without exposing the backend source or environment file.
app.use("/backend", (req, res) => res.sendStatus(404));
app.use(express.static(FRONTEND_DIRECTORY, {
  dotfiles: "deny",
  index: "index.html"
}));

const connectWithRetry = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.log(`Retrying MongoDB connection in ${DATABASE_RETRY_DELAY_MS / 1000} seconds...`);
    setTimeout(connectWithRetry, DATABASE_RETRY_DELAY_MS);
  }
};

const startServer = () => {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Open http://localhost:${PORT}/auth.html`);
  });

  connectWithRetry();
};

startServer();
