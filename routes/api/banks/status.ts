import { Handlers } from "$fresh/server.ts";
import { jsonResponse } from "../../../utils/auth.ts";
import { getBankStatuses } from "../../../utils/db.ts";

export const handler: Handlers = {
  /**
   * GET /api/banks/status
   * Retorna el estado en vivo (semáforo) de todos los bancos.
   *
   * Lógica:
   * - Consulta reportes de los últimos 30 minutos.
   * - Si un banco tiene >= 3 reportes → status: "down" (🔴)
   * - Si tiene < 3 → status: "operational" (🟢)
   *
   * Respuesta: { data: BankStatus[] }
   */
  async GET(_req) {
    const statuses = await getBankStatuses();

    return jsonResponse({ data: statuses });
  },
};
