import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Separate from vite.config.ts: tests need neither the Start compiler nor nitro.
export default defineConfig({
	plugins: [react()],
	resolve: { tsconfigPaths: true },
	test: {
		environment: 'jsdom',
		include: ['src/**/*.test.{ts,tsx}'],
	},
});
