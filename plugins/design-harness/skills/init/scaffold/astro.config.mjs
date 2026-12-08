// The site's Astro configuration: static output, Tailwind CSS v4 through its Vite
// plugin. The mechanics are CLAUDE.md's, beside this file (PRODUCT.md → „Design-run
// instructions" names it).
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: { plugins: [tailwindcss()] },
});
