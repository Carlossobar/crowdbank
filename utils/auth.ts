import { supabase } from "./supabase.ts";

export interface AuthUser {
  id: string;
  email: string;
  full_name?: string;
}

/**
 * Extrae el JWT del header Authorization y valida al usuario con Supabase.
 * Retorna el usuario autenticado o null si el token es inválido/ausente.
 */
export async function getUserFromRequest(
  req: Request,
): Promise<AuthUser | null> {
  const authHeader = req.headers.get("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.replace("Bearer ", "");

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    console.error("Error validando token:", error?.message);
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? "",
    full_name: user.user_metadata?.full_name,
  };
}

/**
 * Helper para construir respuestas JSON estandarizadas.
 */
export function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
