import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  site: 'https://your-blog.azurestaticapps.net',
  output: 'static',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin/'),
    }),
  ],
  build: {
    inlineStylesheets: 'auto',
  },
  vite: {
    resolve: {
      alias: {
        '@': '/src',
        '@blog-engine': '/src/blog-engine',
        '@plugins': '/src/plugins',
        '@themes': '/src/themes',
        '@ai': '/ai',
        '@api': '/api',
      },
    },
    ssr: {
      noExternal: ['flexsearch'],
    },
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
