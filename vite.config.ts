// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";
import { loadEnv } from "vite";

// Only these public, website-restricted Maps settings may enter browser code.
const mapsEnv = loadEnv("production", process.cwd(), "VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_");
const mapsDefines = Object.fromEntries(
  ["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY", "VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"]
    .flatMap((name) => {
      const value = process.env[name] || mapsEnv[name];
      return value ? [[`import.meta.env.${name}`, JSON.stringify(value)]] : [];
    }),
);

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    // Public project connection settings must also be present when the publish
    // environment does not provide VITE_* values. Never put private keys here.
    define: {
      ...mapsDefines,
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify("https://dxqqbthojstynokgeytl.supabase.co"),
      "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify("sb_publishable_LTLn3RCNlLyiGtPYwnTJDA_LhuwGzNl"),
    },
    plugins: [mcpPlugin()],
  },
});
