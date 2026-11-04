import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // Next.js `server-only` throws outside the RSC graph; stub for unit tests.
      "server-only": path.resolve(
        __dirname,
        "./src/lib/sorting/test/server-only-stub.ts"
      ),
    },
  },
});

