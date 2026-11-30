// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import { readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

const isDev = process.argv.includes('dev');

/** @type {import('astro').AstroIntegration} */
const omitUnusedToreanSource = {
  name: 'omit-unused-torean-source',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      // Retain the local CMS source. Ship it automatically if a future build references it.
      const files = await readdir(dir, { recursive: true, withFileTypes: true });
      const textFiles = files.filter((entry) => entry.isFile() && /\.(?:html|css|m?js|json|xml|svg)$/i.test(entry.name));
      for (const entry of textFiles) {
        const contents = await readFile(join(entry.parentPath, entry.name), 'utf8');
        if (/torean(?:\.|%2e)png/i.test(contents)) return;
      }
      await rm(new URL('images/torean.png', dir), { force: true });
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // Keystatic adds server-rendered admin/API routes, so keep it available in
  // local development and leave it out of the static GitHub Pages build.
  integrations: [react(), ...(isDev ? [keystatic()] : [omitUnusedToreanSource])],
  output: 'static',
  site: 'https://asgardrinjanitrekking.com',
});
