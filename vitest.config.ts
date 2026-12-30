import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Sengaja terpisah dari vite.config.ts: plugin tanstackStart, nitro, dan devtools
// tidak diperlukan (dan bisa mengganggu) saat testing.
export default defineConfig({
	plugins: [react()],
	resolve: { tsconfigPaths: true },
	test: {
		// nilai palsu: db.ts & token.server.ts melempar error saat di-import bila kosong
		env: {
			DATABASE_URL: "postgresql://test:test@localhost:5432/test",
			JWT_SECRET: "secret-khusus-test-minimal-32-karakter",
		},
		restoreMocks: true,
		projects: [
			{
				extends: true,
				test: { name: "unit", environment: "node", include: ["src/**/*.test.ts"] },
			},
			{
				extends: true,
				test: {
					name: "ui",
					environment: "jsdom",
					include: ["src/**/*.test.tsx"],
					setupFiles: ["./src/test/setup.ts"],
				},
			},
		],
		coverage: {
			include: ["src/{lib,schemas,repositories,middlewares,routes,components/forms}/**"],
		},
	},
});
