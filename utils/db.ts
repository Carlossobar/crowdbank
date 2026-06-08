import { supabase } from "./supabase.ts";

// ==========================================
// INTERFACES
// ==========================================

export interface Bank {
  id: string;
  name: string;
  logo_url: string;
}

export interface Report {
  id?: string;
  bank_id: string;
  user_id: string;
  service_type: "web" | "app" | "cajero";
  description?: string;
  created_at?: string;
}

export interface UXEvaluation {
  id?: string;
  bank_id: string;
  user_id: string;
  usability_score: number;
  accessibility_score: number;
  unsubscribe_ease_score: number;
  created_at?: string;
}

export interface Benefit {
  id?: string;
  bank_id: string;
  user_id: string;
  month: number;
  year: number;
  description: string;
  created_at?: string;
}

export interface BankStatus {
  bank_id: string;
  name: string;
  logo_url: string;
  report_count: number;
  status: "operational" | "down";
}

export interface UXAverages {
  bank_id: string;
  avg_usability: number;
  avg_accessibility: number;
  avg_unsubscribe_ease: number;
  total_evaluations: number;
}

// Constantes de la lógica de negocio
const SEMAPHORE_WINDOW_MINUTES = 30;
const SEMAPHORE_THRESHOLD = 3;

// Tipos de servicio válidos para reportes
export const VALID_SERVICE_TYPES = ["web", "app", "cajero"] as const;

// ==========================================
// BANKS
// ==========================================

export async function getBanks(): Promise<Bank[]> {
  const { data, error } = await supabase
    .from("banks")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("Error obteniendo bancos:", error.message);
    return [];
  }

  return data as Bank[];
}

/**
 * Crea un nuevo banco en la base de datos.
 */
export async function createBank(
  bank: Pick<Bank, "name" | "logo_url">,
): Promise<Bank | null> {
  const { data, error } = await supabase
    .from("banks")
    .insert({
      name: bank.name,
      logo_url: bank.logo_url || "",
    })
    .select()
    .single();

  if (error) {
    console.error("Error creando banco:", error.message);
    return null;
  }

  return data as Bank;
}

/**
 * Busca un banco por nombre (case-insensitive). Si no existe, lo crea.
 * Útil para que los usuarios puedan reportar bancos nuevos sin duplicados.
 */
export async function getOrCreateBank(
  name: string,
  logoUrl = "",
): Promise<Bank | null> {
  // Buscar si ya existe (comparación case-insensitive)
  const { data: existing, error: searchError } = await supabase
    .from("banks")
    .select("*")
    .ilike("name", name)
    .maybeSingle();

  if (searchError) {
    console.error("Error buscando banco:", searchError.message);
    return null;
  }

  if (existing) {
    return existing as Bank;
  }

  // No existe, crearlo
  return await createBank({ name, logo_url: logoUrl });
}

// ==========================================
// REPORTS (Incidentes de Caída)
// ==========================================

/**
 * Crea un nuevo reporte de caída de servicio bancario.
 */
export async function createReport(
  report: Pick<Report, "bank_id" | "user_id" | "service_type" | "description">,
): Promise<Report | null> {
  const { data, error } = await supabase
    .from("reports")
    .insert({
      bank_id: report.bank_id,
      user_id: report.user_id,
      service_type: report.service_type,
      description: report.description || null,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creando reporte:", error.message);
    return null;
  }

  return data as Report;
}

/**
 * Obtiene reportes, opcionalmente filtrados por banco.
 */
export async function getReports(bankId?: string): Promise<Report[]> {
  let query = supabase
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false });

  if (bankId) {
    query = query.eq("bank_id", bankId);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error obteniendo reportes:", error.message);
    return [];
  }

  return data as Report[];
}

/**
 * Obtiene los reportes creados en los últimos N minutos.
 * Se usa internamente para calcular el semáforo de estado.
 */
export async function getRecentReports(
  minutes: number = SEMAPHORE_WINDOW_MINUTES,
): Promise<Report[]> {
  const since = new Date(Date.now() - minutes * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .gte("created_at", since);

  if (error) {
    console.error("Error obteniendo reportes recientes:", error.message);
    return [];
  }

  return data as Report[];
}

// ==========================================
// UX EVALUATIONS (Evaluaciones de Experiencia)
// ==========================================

/**
 * Crea una nueva evaluación de experiencia de usuario.
 */
export async function createUXEvaluation(
  evaluation: Pick<
    UXEvaluation,
    | "bank_id"
    | "user_id"
    | "usability_score"
    | "accessibility_score"
    | "unsubscribe_ease_score"
  >,
): Promise<UXEvaluation | null> {
  const { data, error } = await supabase
    .from("ux_evaluations")
    .insert({
      bank_id: evaluation.bank_id,
      user_id: evaluation.user_id,
      usability_score: evaluation.usability_score,
      accessibility_score: evaluation.accessibility_score,
      unsubscribe_ease_score: evaluation.unsubscribe_ease_score,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creando evaluación UX:", error.message);
    return null;
  }

  return data as UXEvaluation;
}

/**
 * Obtiene evaluaciones UX, opcionalmente filtradas por banco.
 */
export async function getUXEvaluations(
  bankId?: string,
): Promise<UXEvaluation[]> {
  let query = supabase
    .from("ux_evaluations")
    .select("*")
    .order("created_at", { ascending: false });

  if (bankId) {
    query = query.eq("bank_id", bankId);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error obteniendo evaluaciones UX:", error.message);
    return [];
  }

  return data as UXEvaluation[];
}

/**
 * Calcula los promedios de scores UX para un banco específico.
 */
export async function getAverageUXScores(
  bankId: string,
): Promise<UXAverages | null> {
  const evaluations = await getUXEvaluations(bankId);

  if (evaluations.length === 0) {
    return null;
  }

  const total = evaluations.length;
  const sumUsability = evaluations.reduce(
    (acc, e) => acc + e.usability_score,
    0,
  );
  const sumAccessibility = evaluations.reduce(
    (acc, e) => acc + e.accessibility_score,
    0,
  );
  const sumUnsubscribe = evaluations.reduce(
    (acc, e) => acc + e.unsubscribe_ease_score,
    0,
  );

  return {
    bank_id: bankId,
    avg_usability: Math.round((sumUsability / total) * 10) / 10,
    avg_accessibility: Math.round((sumAccessibility / total) * 10) / 10,
    avg_unsubscribe_ease: Math.round((sumUnsubscribe / total) * 10) / 10,
    total_evaluations: total,
  };
}

// ==========================================
// BENEFITS (Beneficios Bancarios)
// ==========================================

/**
 * Crea un nuevo beneficio reportado por la comunidad.
 */
export async function createBenefit(
  benefit: Pick<
    Benefit,
    "bank_id" | "user_id" | "month" | "year" | "description"
  >,
): Promise<Benefit | null> {
  const { data, error } = await supabase
    .from("benefits")
    .insert({
      bank_id: benefit.bank_id,
      user_id: benefit.user_id,
      month: benefit.month,
      year: benefit.year,
      description: benefit.description,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creando beneficio:", error.message);
    return null;
  }

  return data as Benefit;
}

/**
 * Obtiene beneficios con filtros opcionales por banco, mes y año.
 */
export async function getBenefits(
  bankId?: string,
  month?: number,
  year?: number,
): Promise<Benefit[]> {
  let query = supabase
    .from("benefits")
    .select("*")
    .order("created_at", { ascending: false });

  if (bankId) {
    query = query.eq("bank_id", bankId);
  }
  if (month) {
    query = query.eq("month", month);
  }
  if (year) {
    query = query.eq("year", year);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error obteniendo beneficios:", error.message);
    return [];
  }

  return data as Benefit[];
}

// ==========================================
// SEMÁFORO: Estado en Vivo de los Bancos
// ==========================================

/**
 * Calcula el estado en vivo de todos los bancos basado en reportes recientes.
 *
 * Algoritmo:
 * - Obtiene todos los bancos y los reportes de los últimos 30 minutos.
 * - Agrupa los reportes por bank_id y cuenta cuántos hay.
 * - Si un banco tiene >= 3 reportes en la ventana → status: "down" (🔴)
 * - Si tiene < 3 reportes → status: "operational" (🟢)
 */
export async function getBankStatuses(): Promise<BankStatus[]> {
  // Obtenemos bancos y reportes recientes en paralelo
  const [banks, recentReports] = await Promise.all([
    getBanks(),
    getRecentReports(SEMAPHORE_WINDOW_MINUTES),
  ]);

  // Contamos reportes por banco
  const reportCounts = new Map<string, number>();
  for (const report of recentReports) {
    const current = reportCounts.get(report.bank_id) || 0;
    reportCounts.set(report.bank_id, current + 1);
  }

  // Construimos el estado de cada banco
  return banks.map((bank) => {
    const count = reportCounts.get(bank.id) || 0;
    return {
      bank_id: bank.id,
      name: bank.name,
      logo_url: bank.logo_url,
      report_count: count,
      status: count >= SEMAPHORE_THRESHOLD ? "down" : "operational",
    };
  });
}