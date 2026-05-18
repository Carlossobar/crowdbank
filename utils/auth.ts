import { createGoogleOAuthConfig } from "@deno/kv-oauth";
import "@std/dotenv/load"; // Load .env file automatically

export const oauthConfig = createGoogleOAuthConfig({
  redirectUri: "http://localhost:8000/api/auth/callback",
  scope: ["profile", "email"],
});
