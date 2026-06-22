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
  quality_of_service_score: number;
  fair_price_score: number;
  created_at?: string;
}

export type BenefitCategory = "supermercados" | "restaurantes" | "salud" | "retail" | "entretencion";
export const VALID_BENEFIT_CATEGORIES: BenefitCategory[] = ["supermercados", "restaurantes", "salud", "retail", "entretencion"];

export interface Benefit {
  id?: string;
  bank_id: string;
  user_id: string;
  month: number;
  year: number;
  description: string;
  category: BenefitCategory;
  created_at?: string;
}

export interface BankStatus {
  bank_id: string;
  name: string;
  logo_url: string;
  report_count: number;
  status: "operational" | "warning" | "down";
}

export interface UXAverages {
  bank_id: string;
  usability_avg: number;
  accessibility_avg: number;
  unsubscribe_ease_avg: number;
  quality_of_service_avg: number;
  fair_price_avg: number;
  total_evaluations: number;
}

// Business logic constants
const SEMAPHORE_WINDOW_MINUTES = 30;
const SEMAPHORE_THRESHOLD = 3;

// Valid service types for reports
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
 * Creates a new bank in the database.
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
 * Searches for a bank by name (case-insensitive). If it doesn't exist, it creates it.
 * Useful so users can report new banks without duplicates.
 */
export async function getOrCreateBank(
  name: string,
  logoUrl = "",
): Promise<Bank | null> {
  // Search if it already exists (case-insensitive comparison)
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

  // Does not exist, create it
  return await createBank({ name, logo_url: logoUrl });
}

// ==========================================
// REPORTS (Outage Incidents)
// ==========================================

/**
 * Creates a new banking service outage report.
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
      issue_type: report.service_type, // Required by Supabase (NOT NULL)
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
 * Retrieves reports, optionally filtered by bank.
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
 * Retrieves reports created in the last N minutes.
 * Used internally to calculate the status semaphore.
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
// UX EVALUATIONS (Experience Evaluations)
// ==========================================

/**
 * Creates a new user experience evaluation.
 */
export async function createUXEvaluation(
  evaluation: Pick<
    UXEvaluation,
    | "bank_id"
    | "user_id"
    | "usability_score"
    | "accessibility_score"
    | "unsubscribe_ease_score"
    | "quality_of_service_score"
    | "fair_price_score"
  >,
): Promise<UXEvaluation | null> {
  // Build insert payload with only columns that exist in the DB
  const insertData: Record<string, unknown> = {
    bank_id: evaluation.bank_id,
    user_id: evaluation.user_id,
    usability_score: evaluation.usability_score,
    accessibility_score: evaluation.accessibility_score,
    unsubscribe_ease_score: evaluation.unsubscribe_ease_score,
  };

  // These columns may not exist yet in Supabase — include only if present
  if (evaluation.quality_of_service_score !== undefined) {
    insertData.quality_of_service_score = evaluation.quality_of_service_score;
  }
  if (evaluation.fair_price_score !== undefined) {
    insertData.fair_price_score = evaluation.fair_price_score;
  }

  const { data, error } = await supabase
    .from("ux_evaluations")
    .insert(insertData)
    .select()
    .single();

  if (error) {
    console.error("Error creando evaluación UX:", error.message);
    return null;
  }

  return data as UXEvaluation;
}

/**
 * Retrieves UX evaluations, optionally filtered by bank.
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
 * Calculates the average UX scores for a specific bank.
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
    (acc, e) => acc + (e.usability_score || 0),
    0,
  );
  const sumAccessibility = evaluations.reduce(
    (acc, e) => acc + (e.accessibility_score || 0),
    0,
  );
  const sumUnsubscribe = evaluations.reduce(
    (acc, e) => acc + (e.unsubscribe_ease_score || 0),
    0,
  );
  const sumQuality = evaluations.reduce(
    (acc, e) => acc + (e.quality_of_service_score || 0),
    0,
  );
  const sumPrice = evaluations.reduce(
    (acc, e) => acc + (e.fair_price_score || 0),
    0,
  );

  return {
    bank_id: bankId,
    usability_avg: Math.round((sumUsability / total) * 10) / 10,
    accessibility_avg: Math.round((sumAccessibility / total) * 10) / 10,
    unsubscribe_ease_avg: Math.round((sumUnsubscribe / total) * 10) / 10,
    quality_of_service_avg: Math.round((sumQuality / total) * 10) / 10,
    fair_price_avg: Math.round((sumPrice / total) * 10) / 10,
    total_evaluations: total,
  };
}

// ==========================================
// BENEFITS (Banking Benefits)
// ==========================================

/**
 * Creates a new benefit reported by the community.
 */
export async function createBenefit(
  benefit: Pick<
    Benefit,
    "bank_id" | "user_id" | "month" | "year" | "description" | "category"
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
      category: benefit.category,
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
 * Retrieves benefits with optional filters by bank, month and year.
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
// SEMAPHORE: Live Status of Banks
// ==========================================

/**
 * Calculates the live status of all banks based on recent reports.
 *
 * Algorithm:
 * - Gets all banks and reports from the last 30 minutes.
 * - Groups reports by bank_id and counts how many there are.
 * - If a bank has >= 3 reports in the window → status: "down" (🔴)
 * - If it has < 3 reports → status: "operational" (🟢)
 */
export async function getBankStatuses(): Promise<BankStatus[]> {
  // Get banks and recent reports in parallel
  const [banks, recentReports] = await Promise.all([
    getBanks(),
    getRecentReports(SEMAPHORE_WINDOW_MINUTES),
  ]);

  // Count reports by bank
  const reportCounts = new Map<string, number>();
  for (const report of recentReports) {
    const current = reportCounts.get(report.bank_id) || 0;
    reportCounts.set(report.bank_id, current + 1);
  }

  // Build the status of each bank
  return banks.map((bank) => {
    const count = reportCounts.get(bank.id) || 0;

    let status: "operational" | "warning" | "down" = "operational";
    if (count >= SEMAPHORE_THRESHOLD) {
      status = "down";
    } else if (count === 2) {
      status = "warning";
    }

    return {
      bank_id: bank.id,
      name: bank.name,
      logo_url: bank.logo_url,
      report_count: count,
      status,
    };
  });
}
