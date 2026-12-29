import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths, so the app also works behind a proxy on a subpath.
  base: './',
  plugins: [svelte()],
});
