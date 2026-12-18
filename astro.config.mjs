import { defineConfig } from 'astro/config';
import pwa from './src/pwa/integration.mjs';

export default defineConfig({
  site: 'https://shashvatam.raxp.workers.dev',
  trailingSlash: 'ignore',
  integrations: [pwa()],
});
