import type { Plugin, PluginContext } from '../types';

/**
 * Example plugin: SEO Optimizer
 * Adds meta tags and structured data to blog posts
 */
export const seoPlugin: Plugin = {
  name: 'seo-optimizer',
  version: '1.0.0',

  async initialize(context: PluginContext) {
    context.logger.info('SEO Optimizer plugin initialized');
  },

  hooks: {
    async afterRender(content: string): Promise<string> {
      // Add JSON-LD structured data
      const structuredData = `
        <script type="application/ld+json">
        {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "headline": "Blog Post Title",
          "author": {
            "@type": "Person",
            "name": "Author Name"
          }
        }
        </script>
      `;

      return content + structuredData;
    },
  },
};
