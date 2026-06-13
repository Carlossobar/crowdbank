import { Hono } from "npm:hono";
import { getBanks, getOrCreateBank, getBankStatuses } from "../utils/db.ts";
import { getUserFromToken } from "../utils/auth.ts";

const banksApi = new Hono();

/**
 * GET /api/banks
 * Lista todos los bancos registrados.
 */
banksApi.get("/", async (c) => {
  const banks = await getBanks();
  return c.json({ data: banks });
});

/**
 * GET /api/banks/status
 * Retorna el estado en vivo (semáforo) de todos los bancos.
 */
banksApi.get("/status", async (c) => {
  const statuses = await getBankStatuses();
  return c.json({ data: statuses });
});

/**
 * POST /api/banks
 * Agrega un banco si no existe.
 */
banksApi.post("/", async (c) => {
  const authHeader = c.req.header("Authorization");
  const user = await getUserFromToken(authHeader);
  if (!user) {
    return c.json({ error: "No autorizado. Inicia sesión para agregar bancos." }, 401);
  }

  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "El cuerpo de la petición debe ser JSON válido." }, 400);
  }

  const { name, logo_url } = body as { name?: string; logo_url?: string };

  if (!name || name.trim().length === 0) {
    return c.json({ error: "El campo 'name' es obligatorio y no puede estar vacío." }, 400);
  }

  const bank = await getOrCreateBank(name.trim(), logo_url?.trim());

  if (!bank) {
    return c.json({ error: "Error interno al crear o buscar el banco." }, 500);
  }

  return c.json({ data: bank }, 201);
});

export default banksApi;
