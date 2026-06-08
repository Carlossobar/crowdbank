import { Handlers } from "$fresh/server.ts";
import { getUserFromRequest, jsonResponse } from "../../utils/auth.ts";
import {
  createReport,
  getReports,
  VALID_SERVICE_TYPES,
} from "../../utils/db.ts";

export const handler: Handlers = {
  /**
   * GET /api/reports?bank_id=<uuid>
   * Lista reportes de caídas. Filtro opcional por banco.
   */
  async GET(req) {
    const url = new URL(req.url);
    const bankId = url.searchParams.get("bank_id") || undefined;

    const reports = await getReports(bankId);

    return jsonResponse({ data: reports });
  },

  /**
   * POST /api/reports
   * Crea un nuevo reporte de caída.
   * Requiere autenticación (JWT en header Authorization).
   * Body: { bank_id: string, service_type: "web"|"app"|"cajero", description?: string }
   */
  async POST(req) {
    // 1. Validar autenticación
    const user = await getUserFromRequest(req);
    if (!user) {
      return jsonResponse({ error: "No autorizado. Inicia sesión para reportar." }, 401);
    }

    // 2. Parsear body
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: "El cuerpo de la petición debe ser JSON válido." }, 400);
    }

    // 3. Validar campos requeridos
    const { bank_id, service_type, description } = body as {
      bank_id?: string;
      service_type?: string;
      description?: string;
    };

    if (!bank_id) {
      return jsonResponse({ error: "El campo 'bank_id' es obligatorio." }, 400);
    }

    if (!service_type || !VALID_SERVICE_TYPES.includes(service_type as typeof VALID_SERVICE_TYPES[number])) {
      return jsonResponse(
        {
          error: `El campo 'service_type' debe ser uno de: ${VALID_SERVICE_TYPES.join(", ")}`,
        },
        400,
      );
    }

    // 4. Crear el reporte
    const report = await createReport({
      bank_id: bank_id as string,
      user_id: user.id,
      service_type: service_type as "web" | "app" | "cajero",
      description: description as string | undefined,
    });

    if (!report) {
      return jsonResponse({ error: "Error interno al crear el reporte." }, 500);
    }

    return jsonResponse({ data: report }, 201);
  },
};
