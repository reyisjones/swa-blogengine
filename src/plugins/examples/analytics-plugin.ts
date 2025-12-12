import type { Plugin, PluginContext } from '../types';

/**
 * Example plugin: Analytics Tracker
 * Injects analytics tracking code
 */
export const analyticsPlugin: Plugin = {
  name: 'analytics-tracker',
  version: '1.0.0',

  async initialize(context: PluginContext) {
    context.logger.info('Analytics Tracker plugin initialized');
  },

  hooks: {
    async afterRender(content: string): Promise<string> {
      const analyticsScript = `
        <script>
          // Analytics tracking code
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'GA_TRACKING_ID');
        </script>
      `;

      return content + analyticsScript;
    },
  },
};
