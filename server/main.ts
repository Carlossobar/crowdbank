import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import banksApi from "./api/banks.ts";
import reportsApi from "./api/reports.ts";
import uxEvaluationsApi from "./api/ux-evaluations.ts";
import benefitsApi from "./api/benefits.ts";

const app = new Hono();

// Enable CORS for frontend Vite development server
app.use("/*", cors({
  origin: "*", // En desarrollo permitimos todo, luego se puede restringir al puerto de Vite (ej: http://localhost:5173)
}));

// Endpoints API
app.route("/api/banks", banksApi);
app.route("/api/reports", reportsApi);
app.route("/api/ux-evaluations", uxEvaluationsApi);
app.route("/api/benefits", benefitsApi);

// Healthcheck
app.get("/api/health", (c) => c.json({ status: "ok", message: "Bot Auditor API Running" }));

Deno.serve(app.fetch);
