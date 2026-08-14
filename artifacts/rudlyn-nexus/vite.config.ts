import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    "BASE_PATH environment variable is required but was not provided.",
  );
}

// P5-04: inject a CSP <meta> into the built index.html only (dev needs Vite's
// inline scripts, which a strict CSP would block).
const CSP_CONTENT = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const injectCspMeta = () => ({
  name: "inject-csp-meta",
  apply: "build" as const,
  transformIndexHtml(html: string) {
    return html.replace(
      "<!-- CSP meta is injected at build time (production only) — see vite.config.ts -->",
      `<meta http-equiv="Content-Security-Policy" content="${CSP_CONTENT}" />`,
    );
  },
});

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    injectCspMeta(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  // server: {
  //   port,
  //   strictPort: true,
  //   host: "0.0.0.0",
  //   allowedHosts: true,
  //   fs: {
  //     strict: true,
  //   },
  // },
  server: {
  port,
  strictPort: true,
  host: "0.0.0.0",
  allowedHosts: true,

  proxy: {
    "/api": {
      target: "http://localhost:5000",
      changeOrigin: true,
    },
  },

  fs: {
    strict: true,
  },
},
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
