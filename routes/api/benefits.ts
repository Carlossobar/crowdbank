import { Handlers } from "$fresh/server.ts";
import { getUserFromRequest, jsonResponse } from "../../utils/auth.ts";
import { createBenefit, getBenefits } from "../../utils/db.ts";

export const handler: Handlers = {
  /**
   * GET /api/benefits?bank_id=<uuid>&month=<1-12>&year=<YYYY>
   * Lista beneficios con filtros opcionales.
   */
  async GET(req) {
    const url = new URL(req.url);
    const bankId = url.searchParams.get("bank_id") || undefined;
    const month = url.searchParams.get("month")
      ? parseInt(url.searchParams.get("month")!)
      : undefined;
    const year = url.searchParams.get("year")
      ? parseInt(url.searchParams.get("year")!)
      : undefined;

    const benefits = await getBenefits(bankId, month, year);

    return jsonResponse({ data: benefits });
  },

  /**
   * POST /api/benefits
   * Crea un nuevo beneficio reportado por la comunidad.
   * Requiere autenticación.
   * Body: { bank_id, month, year, description }
   */
  async POST(req) {
    // 1. Validar autenticación
    const user = await getUserFromRequest(req);
    if (!user) {
      return jsonResponse(
        { error: "No autorizado. Inicia sesión para agregar beneficios." },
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

    // 3. Validar campos requeridos
    const { bank_id, month, year, description } = body as {
      bank_id?: string;
      month?: number;
      year?: number;
      description?: string;
    };

    if (!bank_id) {
      return jsonResponse({ error: "El campo 'bank_id' es obligatorio." }, 400);
    }

    if (!description || description.trim().length === 0) {
      return jsonResponse(
        { error: "El campo 'description' es obligatorio y no puede estar vacío." },
        400,
      );
    }

    if (!month || !Number.isInteger(month) || month < 1 || month > 12) {
      return jsonResponse(
        { error: "El campo 'month' debe ser un número entero entre 1 y 12." },
        400,
      );
    }

    if (!year || !Number.isInteger(year) || year < 2020 || year > 2030) {
      return jsonResponse(
        { error: "El campo 'year' debe ser un número entero entre 2020 y 2030." },
        400,
      );
    }

    // 4. Crear el beneficio
    const benefit = await createBenefit({
      bank_id: bank_id as string,
      user_id: user.id,
      month: month as number,
      year: year as number,
      description: description.trim(),
    });

    if (!benefit) {
      return jsonResponse(
        { error: "Error interno al crear el beneficio." },
        500,
      );
    }

    return jsonResponse({ data: benefit }, 201);
  },
};
