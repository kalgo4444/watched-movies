import tailwindcss from '@tailwindcss/vite';
import { devtools } from '@tanstack/devtools-vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => ({
	// PORT from .env (or the shell); Docker passes it too.
	server: { port: Number(loadEnv(mode, process.cwd(), '').PORT) || 3000 },
	resolve: { tsconfigPaths: true },
	// nitro builds a Node server into .output (`npm run start`, Docker).
	plugins: [
		devtools(),
		tailwindcss(),
		tanstackStart(),
		nitro({ compressPublicAssets: true }),
		viteReact(),
	],
}));
