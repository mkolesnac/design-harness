// The site's Astro configuration: static output, Tailwind CSS v4 through its Vite
// plugin.
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: { plugins: [tailwindcss()] },
});
