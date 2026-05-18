import { Handlers } from "$fresh/server.ts";
import { signIn } from "@deno/kv-oauth";
import { oauthConfig } from "../../../utils/auth.ts";

export const handler: Handlers = {
  async GET(req) {
    return await signIn(req, oauthConfig);
  },
};