// The site's Astro configuration: static output, Tailwind CSS v4 through its Vite
// plugin. The mechanics are the instructions file's (CLAUDE.md beside this file).
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: { plugins: [tailwindcss()] },
});
