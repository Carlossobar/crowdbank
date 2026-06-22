import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  envDir: "../", // Carga el .env desde la raíz del proyecto
  envPrefix: ["VITE_", "SUPABASE_"], // Permite que React lea las variables que empiezan con SUPABASE_
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
});
