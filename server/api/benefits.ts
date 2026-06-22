import { Hono } from "npm:hono";
import { getUserFromToken } from "../utils/auth.ts";
import { createBenefit, getBenefits, VALID_BENEFIT_CATEGORIES, type BenefitCategory } from "../utils/db.ts";

const benefitsApi = new Hono();

/**
 * GET /api/benefits?bank_id=<uuid>&month=<1-12>&year=<YYYY>
 * Lists benefits with optional filters.
 */
benefitsApi.get("/", async (c) => {
  const bankId = c.req.query("bank_id") || undefined;
  const monthStr = c.req.query("month");
  const yearStr = c.req.query("year");

  const month = monthStr ? parseInt(monthStr, 10) : undefined;
  const year = yearStr ? parseInt(yearStr, 10) : undefined;

  const benefits = await getBenefits(bankId, month, year);
  return c.json({ data: benefits });
});

/**
 * POST /api/benefits
 * Creates a new benefit reported by the community.
 */
benefitsApi.post("/", async (c) => {
  const authHeader = c.req.header("Authorization");
  const user = await getUserFromToken(authHeader);
  if (!user) {
    return c.json({ error: "No autorizado. Inicia sesión para agregar beneficios." }, 401);
  }

  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "El cuerpo de la petición debe ser JSON válido." }, 400);
  }

  const { bank_id, month, year, description, category } = body as {
    bank_id?: string;
    month?: number;
    year?: number;
    description?: string;
    category?: BenefitCategory;
  };

  if (!bank_id) {
    return c.json({ error: "El campo 'bank_id' es obligatorio." }, 400);
  }

  if (!description || description.trim().length === 0) {
    return c.json({ error: "El campo 'description' es obligatorio y no puede estar vacío." }, 400);
  }

  if (!month || !Number.isInteger(month) || month < 1 || month > 12) {
    return c.json({ error: "El campo 'month' debe ser un número entero entre 1 y 12." }, 400);
  }

  if (!year || !Number.isInteger(year) || year < 2020 || year > 2030) {
    return c.json({ error: "El campo 'year' debe ser un número entero entre 2020 y 2030." }, 400);
  }

  if (!category || !VALID_BENEFIT_CATEGORIES.includes(category)) {
    return c.json(
      { error: `El campo 'category' debe ser uno de: ${VALID_BENEFIT_CATEGORIES.join(", ")}` },
      400
    );
  }

  const benefit = await createBenefit({
    bank_id,
    user_id: user.id,
    month,
    year,
    description: description.trim(),
    category,
  });

  if (!benefit) {
    return c.json({ error: "Error interno al crear el beneficio." }, 500);
  }

  return c.json({ data: benefit }, 201);
});

export default benefitsApi;
