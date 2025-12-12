import type { Plugin, PluginContext } from '../types';

/**
 * Example plugin: Code Syntax Highlighter
 * Enhances code blocks with syntax highlighting
 */
export const syntaxHighlighterPlugin: Plugin = {
  name: 'syntax-highlighter',
  version: '1.0.0',

  async initialize(context: PluginContext) {
    context.logger.info('Syntax Highlighter plugin initialized');
  },

  hooks: {
    async beforeRender(content: string): Promise<string> {
      // Add syntax highlighting classes to code blocks
      return content.replace(
        /```(\w+)\n([\s\S]*?)```/g,
        (_, lang, code) => {
          return `<pre class="language-${lang}"><code class="language-${lang}">${code.trim()}</code></pre>`;
        }
      );
    },
  },
};
