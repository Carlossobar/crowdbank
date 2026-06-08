import { Handlers } from "$fresh/server.ts";
import { getUserFromRequest, jsonResponse } from "../../utils/auth.ts";
import {
  createUXEvaluation,
  getUXEvaluations,
  getAverageUXScores,
} from "../../utils/db.ts";

export const handler: Handlers = {
  /**
   * GET /api/ux-evaluations?bank_id=<uuid>
   * Lista evaluaciones UX. Si se pasa bank_id, incluye los promedios.
   */
  async GET(req) {
    const url = new URL(req.url);
    const bankId = url.searchParams.get("bank_id") || undefined;

    const evaluations = await getUXEvaluations(bankId);

    // Si se filtró por banco, incluir los promedios calculados
    let averages = null;
    if (bankId) {
      averages = await getAverageUXScores(bankId);
    }

    return jsonResponse({ data: evaluations, averages });
  },

  /**
   * POST /api/ux-evaluations
   * Crea una nueva evaluación de experiencia de usuario.
   * Requiere autenticación.
   * Body: { bank_id, usability_score, accessibility_score, unsubscribe_ease_score }
   * Scores deben estar entre 1 y 5.
   */
  async POST(req) {
    // 1. Validar autenticación
    const user = await getUserFromRequest(req);
    if (!user) {
      return jsonResponse({ error: "No autorizado. Inicia sesión para evaluar." }, 401);
    }

    // 2. Parsear body
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: "El cuerpo de la petición debe ser JSON válido." }, 400);
    }

    // 3. Validar campos requeridos
    const { bank_id, usability_score, accessibility_score, unsubscribe_ease_score } = body as {
      bank_id?: string;
      usability_score?: number;
      accessibility_score?: number;
      unsubscribe_ease_score?: number;
    };

    if (!bank_id) {
      return jsonResponse({ error: "El campo 'bank_id' es obligatorio." }, 400);
    }

    // Validar que los scores sean números entre 1 y 5
    const scores = { usability_score, accessibility_score, unsubscribe_ease_score };
    for (const [field, value] of Object.entries(scores)) {
      if (value === undefined || value === null) {
        return jsonResponse({ error: `El campo '${field}' es obligatorio.` }, 400);
      }
      if (typeof value !== "number" || value < 1 || value > 5 || !Number.isInteger(value)) {
        return jsonResponse(
          { error: `El campo '${field}' debe ser un número entero entre 1 y 5.` },
          400,
        );
      }
    }

    // 4. Crear la evaluación
    const evaluation = await createUXEvaluation({
      bank_id: bank_id as string,
      user_id: user.id,
      usability_score: usability_score as number,
      accessibility_score: accessibility_score as number,
      unsubscribe_ease_score: unsubscribe_ease_score as number,
    });

    if (!evaluation) {
      return jsonResponse({ error: "Error interno al crear la evaluación." }, 500);
    }

    return jsonResponse({ data: evaluation }, 201);
  },
};
