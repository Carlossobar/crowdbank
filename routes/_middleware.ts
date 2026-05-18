import { FreshContext } from "$fresh/server.ts";
import { getSessionId } from "@deno/kv-oauth";
import { oauthConfig } from "../utils/auth.ts";
import { AppState } from "../types/auth.ts";

export async function handler(req: Request, ctx: FreshContext<AppState>) {
  const sessionId = await getSessionId(req);
  ctx.state.sessionId = sessionId;
  return await ctx.next();
}
