import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "fitnessandi",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-16",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      // Supabase
      SUPABASE_URL: bindings.text("https://osnnnvzuywfzhzhbcvha.supabase.co"),
      SUPABASE_SERVICE_KEY: bindings.secret(),
      NEXT_PUBLIC_SUPABASE_URL: bindings.text("https://osnnnvzuywfzhzhbcvha.supabase.co"),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings.text("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zbm5udnp1eXdmemh6aGJjdmhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI0NjE3MDEsImV4cCI6MjA5ODAzNzcwMX0.j_dl6ddwGpDBQfYunVW1BvQzQH4AcslWSQZOodA83pM"),
      // API Keys
      USDA_API_KEY: bindings.text("nJ5Qgj72gbmFRwQRppiv5lgJjjS4g7A5RqOs9ZTe"),
      GROQ_API_KEY: bindings.secret(),
      // ML Service
      NEXT_PUBLIC_ML_SERVICE_URL: bindings.text("https://fitnessandi-website-production.up.railway.app"),
      MODEL_TYPE: bindings.text("goal_based"),
    },
  }),
});
