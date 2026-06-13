import { Hono } from "npm:hono";
import { getUserFromToken } from "../utils/auth.ts";
import { createReport, getReports, VALID_SERVICE_TYPES } from "../utils/db.ts";

const reportsApi = new Hono();

/**
 * GET /api/reports?bank_id=<uuid>
 * Lista reportes de caídas. Filtro opcional por banco.
 */
reportsApi.get("/", async (c) => {
  const bankId = c.req.query("bank_id") || undefined;
  const reports = await getReports(bankId);
  return c.json({ data: reports });
});

/**
 * POST /api/reports
 * Crea un nuevo reporte de caída.
 */
reportsApi.post("/", async (c) => {
  const authHeader = c.req.header("Authorization");
  const user = await getUserFromToken(authHeader);
  if (!user) {
    return c.json({ error: "No autorizado. Inicia sesión para reportar." }, 401);
  }

  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "El cuerpo de la petición debe ser JSON válido." }, 400);
  }

  const { bank_id, service_type, description } = body as {
    bank_id?: string;
    service_type?: string;
    description?: string;
  };

  if (!bank_id) {
    return c.json({ error: "El campo 'bank_id' es obligatorio." }, 400);
  }

  if (!service_type || !VALID_SERVICE_TYPES.includes(service_type as any)) {
    return c.json(
      { error: `El campo 'service_type' debe ser uno de: ${VALID_SERVICE_TYPES.join(", ")}` },
      400
    );
  }

  const report = await createReport({
    bank_id,
    user_id: user.id,
    service_type: service_type as "web" | "app" | "cajero",
    description,
  });

  if (!report) {
    return c.json({ error: "Error interno al crear el reporte." }, 500);
  }

  return c.json({ data: report }, 201);
});

export default reportsApi;
