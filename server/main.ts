import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { serveStatic } from "npm:hono/deno";
import banksApi from "./api/banks.ts";
import reportsApi from "./api/reports.ts";
import uxEvaluationsApi from "./api/ux-evaluations.ts";
import benefitsApi from "./api/benefits.ts";
import rankingsApi from "./api/rankings.ts";

const app = new Hono();

// Enable CORS for frontend Vite development server
app.use("/*", cors({
  origin: "*", // In development we allow all, later it can be restricted to the Vite port (e.g., http://localhost:5173)
}));

// API Endpoints
app.route("/api/banks", banksApi);
app.route("/api/reports", reportsApi);
app.route("/api/ux-evaluations", uxEvaluationsApi);
app.route("/api/benefits", benefitsApi);
app.route("/api/rankings", rankingsApi);

// Healthcheck
app.get("/api/health", (c) => c.json({ status: "ok", message: "Bot Auditor API Running" }));

// Serve static frontend files (React SPA)
app.use("/*", serveStatic({ root: "./client/dist" }));

// Catch-all route for SPA routing (React Router/Wouter)
app.get("*", serveStatic({ path: "./client/dist/index.html" }));

Deno.serve({ port: 8000, hostname: "0.0.0.0" }, app.fetch);
