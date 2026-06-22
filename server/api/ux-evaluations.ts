import { Hono } from "npm:hono";
import { getUserFromToken } from "../utils/auth.ts";
import { createUXEvaluation, getUXEvaluations, getAverageUXScores } from "../utils/db.ts";

const uxEvaluationsApi = new Hono();

/**
 * GET /api/ux-evaluations?bank_id=<uuid>
 * Lists UX evaluations. If bank_id is provided, includes the averages.
 */
uxEvaluationsApi.get("/", async (c) => {
  const bankId = c.req.query("bank_id") || undefined;
  const evaluations = await getUXEvaluations(bankId);

  let averages = null;
  if (bankId) {
    averages = await getAverageUXScores(bankId);
  }

  return c.json({ data: evaluations, averages });
});

/**
 * POST /api/ux-evaluations
 * Creates a new user experience evaluation.
 */
uxEvaluationsApi.post("/", async (c) => {
  const authHeader = c.req.header("Authorization");
  const user = await getUserFromToken(authHeader);
  if (!user) {
    return c.json({ error: "No autorizado. Inicia sesión para evaluar." }, 401);
  }

  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "El cuerpo de la petición debe ser JSON válido." }, 400);
  }

  const { bank_id, usability_score, accessibility_score, unsubscribe_ease_score, quality_of_service_score, fair_price_score } = body as {
    bank_id?: string;
    usability_score?: number;
    accessibility_score?: number;
    unsubscribe_ease_score?: number;
    quality_of_service_score?: number;
    fair_price_score?: number;
  };

  if (!bank_id) {
    return c.json({ error: "El campo 'bank_id' es obligatorio." }, 400);
  }

  const scores = { usability_score, accessibility_score, unsubscribe_ease_score, quality_of_service_score, fair_price_score };
  for (const [field, value] of Object.entries(scores)) {
    if (value === undefined || value === null) {
      return c.json({ error: `El campo '${field}' es obligatorio.` }, 400);
    }
    if (typeof value !== "number" || value < 1 || value > 5 || !Number.isInteger(value)) {
      return c.json({ error: `El campo '${field}' debe ser un número entero entre 1 y 5.` }, 400);
    }
  }

  const evaluation = await createUXEvaluation({
    bank_id,
    user_id: user.id,
    usability_score: usability_score!,
    accessibility_score: accessibility_score!,
    unsubscribe_ease_score: unsubscribe_ease_score!,
    quality_of_service_score: quality_of_service_score!,
    fair_price_score: fair_price_score!,
  });

  if (!evaluation) {
    return c.json({ error: "Error interno al crear la evaluación." }, 500);
  }

  return c.json({ data: evaluation }, 201);
});

export default uxEvaluationsApi;
