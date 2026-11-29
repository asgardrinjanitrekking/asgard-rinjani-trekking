// Local Keystatic admin server. The main website continues to use astro.config.mjs.
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import { fileURLToPath } from 'node:url';
import { getPublicImagePaths } from './src/lib/public-image-inventory.mjs';

const isDev = process.argv.includes('dev');
const githubPagesImagePrefix = '/asgard-rinjani-trekking/images/';
const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const publicImagePaths = getPublicImagePaths(projectRoot);
const imageInventoryMarker = "const imagePathsSource = '__ASGARD_PUBLIC_IMAGE_PATHS_JSON__';";

const injectPublicImageInventory = {
  name: 'keystatic-public-image-inventory',
  enforce: 'pre',
  transform(code, id) {
    const normalizedId = id.split('?')[0].replaceAll('\\', '/');
    if (!normalizedId.endsWith('/keystatic.config.ts') || !code.includes(imageInventoryMarker)) {
      return null;
    }
    return code.replace(
      imageInventoryMarker,
      `const imagePathsSource = ${JSON.stringify(JSON.stringify(publicImagePaths))};`,
    );
  },
};

const localImagePathAlias = {
  name: 'keystatic-local-github-pages-image-alias',
  configureServer(server) {
    server.middlewares.use((request, _response, next) => {
      if (request.url?.startsWith(githubPagesImagePrefix)) {
        request.url = request.url.replace(githubPagesImagePrefix, '/images/');
      }
      next();
    });
  },
};

export default defineConfig({
  root: projectRoot,
  integrations: [react(), ...(isDev ? [keystatic()] : [])],
  output: 'static',
  base: '/',
  cacheDir: './node_modules/.astro-keystatic',
  vite: {
    cacheDir: './node_modules/.vite-keystatic',
    optimizeDeps: {
      include: ['react-dom/client'],
    },
    plugins: [injectPublicImageInventory, localImagePathAlias],
  },
});
