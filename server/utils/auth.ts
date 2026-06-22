import { supabase } from "./supabase.ts";

export interface AuthUser {
  id: string;
  email: string;
  full_name?: string;
}

/**
 * Extracts the JWT from the Authorization string and validates the user with Supabase.
 * Returns the authenticated user or null if the token is invalid/missing.
 */
export async function getUserFromToken(
  authHeader?: string | null,
): Promise<AuthUser | null> {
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
