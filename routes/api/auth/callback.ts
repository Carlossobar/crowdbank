import { Handlers } from "$fresh/server.ts";
import { handleCallback } from "@deno/kv-oauth";
import { oauthConfig } from "../../../utils/auth.ts";

export const handler: Handlers = {
  async GET(req) {
    const { response } = await handleCallback(req, oauthConfig);
    return response;
  },
};
