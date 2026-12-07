import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import crypto from "crypto";

dotenv.config();

const DATA_DIR = path.resolve(process.cwd(), process.env.DATA_DIR || "./data");
const OUTPUT_DIRECTORY = path.resolve(process.cwd(), process.env.OUTPUT_DIRECTORY || "./exports");
const LOGS_DIR = path.resolve(process.cwd(), "./logs");

// Ensure operational directories exist
[DATA_DIR, OUTPUT_DIRECTORY, LOGS_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Fallback ephemeral secret only if JWT_SECRET is unset in dev/test; production should set JWT_SECRET explicitly.
const DEFAULT_DEV_JWT_SECRET = crypto.randomBytes(32).toString("hex");

export const config = {
  PORT: parseInt(process.env.PORT || "5000", 10),
  NODE_ENV: process.env.NODE_ENV || "development",
  SCRAPER_TIMEOUT: parseInt(process.env.SCRAPER_TIMEOUT || "15000", 10),
  SCRAPER_CONCURRENCY: parseInt(process.env.SCRAPER_CONCURRENCY || "5", 10),
  PLAYWRIGHT_HEADLESS: process.env.PLAYWRIGHT_HEADLESS !== "false",
  DATA_DIR,
  OUTPUT_DIRECTORY,
  LOGS_DIR,
  USER_AGENT:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",
  GOOGLE_CALLBACK_URL:
    process.env.GOOGLE_CALLBACK_URL || "http://localhost:3000/api/auth/google/callback",
  JWT_SECRET: process.env.JWT_SECRET || DEFAULT_DEV_JWT_SECRET,
  SESSION_COOKIE_NAME: "session_token",
  OAUTH_STATE_COOKIE_NAME: "oauth_state",
  SESSION_MAX_AGE_MS: 7 * 24 * 60 * 60 * 1000, // 7 days
};
