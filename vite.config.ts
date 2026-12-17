import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  // served from the root of the custom domain (dsshji.me) — github.io/portfolio/
  // redirects there. If the custom domain is ever removed, set this back to
  // '/portfolio/' for builds.
  base: '/',
  plugins: [react()],
  resolve: {
    // `@` → /src, mirrors the tsconfig path alias
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}));
