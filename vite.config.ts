import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, "");
  const proxyTarget = env.AGENT_ROUTER_PROXY_TARGET || "http://127.0.0.1:3721";

  return {
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          rewrite: (pathValue) => pathValue.replace(/^\/api/, ""),
        },
      },
    },
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("/node_modules/recharts/")) {
              return "charts";
            }
            if (
              id.includes("/node_modules/victory-vendor/") ||
              id.includes("/node_modules/d3-") ||
              id.includes("/node_modules/lodash/") ||
              id.includes("/node_modules/lodash-es/")
            ) {
              return "chart-vendor";
            }
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
