import { Handlers } from "$fresh/server.ts";
import { getUserFromRequest, jsonResponse } from "../../../utils/auth.ts";
import { getBanks, getOrCreateBank } from "../../../utils/db.ts";

export const handler: Handlers = {
  /**
   * GET /api/banks
   * Lista todos los bancos registrados.
   */
  async GET(_req) {
    const banks = await getBanks();
    return jsonResponse({ data: banks });
  },

  /**
   * POST /api/banks
   * Agrega un banco si no existe (búsqueda case-insensitive por nombre).
   * Si ya existe, retorna el banco existente sin duplicar.
   * Requiere autenticación.
   * Body: { name: string, logo_url?: string }
   */
  async POST(req) {
    // 1. Validar autenticación
    const user = await getUserFromRequest(req);
    if (!user) {
      return jsonResponse(
        { error: "No autorizado. Inicia sesión para agregar bancos." },
        401,
      );
    }

    // 2. Parsear body
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return jsonResponse(
        { error: "El cuerpo de la petición debe ser JSON válido." },
        400,
      );
    }

    // 3. Validar campos
    const { name, logo_url } = body as {
      name?: string;
      logo_url?: string;
    };

    if (!name || name.trim().length === 0) {
      return jsonResponse(
        { error: "El campo 'name' es obligatorio y no puede estar vacío." },
        400,
      );
    }

    // 4. Obtener o crear el banco
    const bank = await getOrCreateBank(name.trim(), logo_url?.trim());

    if (!bank) {
      return jsonResponse(
        { error: "Error interno al crear o buscar el banco." },
        500,
      );
    }

    // Determinar si fue creado o ya existía
    const isNew = bank.name.toLowerCase() === name.trim().toLowerCase() &&
      bank.logo_url === (logo_url?.trim() || "");

    return jsonResponse({ data: bank }, 201);
  },
};
