import { Hono } from "npm:hono";
import { getBanks, getOrCreateBank, getBankStatuses, getReports, getAverageUXScores } from "../utils/db.ts";
import { getUserFromToken } from "../utils/auth.ts";

const banksApi = new Hono();

/**
 * GET /api/banks
 * Lists all registered banks.
 */
banksApi.get("/", async (c) => {
  const banks = await getBanks();
  return c.json({ data: banks });
});

/**
 * GET /api/banks/status
 * Returns the live status (semaphore) of all banks.
 */
banksApi.get("/status", async (c) => {
  const statuses = await getBankStatuses();
  return c.json({ data: statuses });
});

/**
 * GET /api/banks/:id/stats
 * Returns the individual real stats for a bank.
 */
banksApi.get("/:id/stats", async (c) => {
  const id = c.req.param("id");
  const [reports, ux] = await Promise.all([
    getReports(id),
    getAverageUXScores(id)
  ]);
  
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentReports = reports.filter(r => new Date(r.created_at || "") >= thirtyDaysAgo);
  
  const uptime = Math.max(0, 100 - (recentReports.length * 2)); // Example formula: -2% per incident
  
  return c.json({
    data: {
      uptime,
      incidents: recentReports.length,
      ux: ux || {
        quality_of_service_avg: 0,
        fair_price_avg: 0,
        unsubscribe_ease_avg: 0,
        usability_avg: 0,
        accessibility_avg: 0
      }
    }
  });
});

/**
 * POST /api/banks
 * Adds a bank if it does not exist.
 */
banksApi.post("/", async (c) => {
  const authHeader = c.req.header("Authorization");
  const user = await getUserFromToken(authHeader);
  if (!user) {
    return c.json({ error: "Unauthorized. Log in to add banks." }, 401);
  }

  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "The request body must be valid JSON." }, 400);
  }

  const { name, logo_url } = body as { name?: string; logo_url?: string };

  if (!name || name.trim().length === 0) {
    return c.json({ error: "The 'name' field is required and cannot be empty." }, 400);
  }

  const bank = await getOrCreateBank(name.trim(), logo_url?.trim());

  if (!bank) {
    return c.json({ error: "Internal error when creating or searching for the bank." }, 500);
  }

  return c.json({ data: bank }, 201);
});

export default banksApi;
