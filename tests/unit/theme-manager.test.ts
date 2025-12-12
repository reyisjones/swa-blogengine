import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ThemeManager } from '../../src/themes/theme-manager';
import type { ThemeConfig } from '../../src/themes/types';

// Mock filesystem
vi.mock('fs/promises', () => ({
  default: {
    readFile: vi.fn(),
  },
}));

describe('ThemeManager', () => {
  let themeManager: ThemeManager;

  beforeEach(() => {
    themeManager = new ThemeManager('src/themes');
    vi.clearAllMocks();
  });

  describe('loadTheme', () => {
    it('should load theme configuration', async () => {
      const fs = await import('fs/promises');
      const mockThemeConfig: ThemeConfig = {
        name: 'default',
        version: '1.0.0',
        description: 'Default theme',
        author: 'Test Author',
        templates: {
          layout: 'templates/layout.astro',
          post: 'templates/post.astro',
          list: 'templates/list.astro',
        },
        styles: {
          main: 'styles/main.css',
        },
        scripts: {
          main: 'scripts/main.js',
        },
        settings: {
          colors: {
            primary: '#007bff',
            secondary: '#6c757d',
          },
        },
      };

      vi.mocked(fs.default.readFile).mockResolvedValue(JSON.stringify(mockThemeConfig));

      await themeManager.loadTheme('default');

      expect(fs.default.readFile).toHaveBeenCalled();
    });

    it('should throw error for invalid theme', async () => {
      const fs = await import('fs/promises');
      vi.mocked(fs.default.readFile).mockRejectedValue(new Error('ENOENT'));

      await expect(themeManager.loadTheme('invalid')).rejects.toThrow();
    });
  });

  describe('getActiveTheme', () => {
    it('should return active theme configuration', async () => {
      const fs = await import('fs/promises');
      const mockThemeConfig: ThemeConfig = {
        name: 'custom',
        version: '2.0.0',
        description: 'Custom theme',
        author: 'Theme Developer',
        templates: {
          layout: 'templates/layout.astro',
          post: 'templates/post.astro',
          list: 'templates/list.astro',
        },
        styles: {
          main: 'styles/main.css',
        },
      };

      vi.mocked(fs.default.readFile).mockResolvedValue(JSON.stringify(mockThemeConfig));

      await themeManager.loadTheme('custom');
      const activeTheme = themeManager.getActiveTheme();

      expect(activeTheme).toBeDefined();
      expect(activeTheme?.name).toBe('custom');
      expect(activeTheme?.version).toBe('2.0.0');
    });

    it('should return undefined if no theme loaded', () => {
      const activeTheme = themeManager.getActiveTheme();
      expect(activeTheme).toBeUndefined();
    });
  });

  describe('getTemplatePath', () => {
    it('should return correct template path', async () => {
      const fs = await import('fs/promises');
      const mockThemeConfig: ThemeConfig = {
        name: 'default',
        version: '1.0.0',
        description: 'Default theme',
        author: 'Test',
        templates: {
          layout: 'templates/layout.astro',
          post: 'templates/post.astro',
          list: 'templates/list.astro',
        },
        styles: {
          main: 'styles/main.css',
        },
      };

      vi.mocked(fs.default.readFile).mockResolvedValue(JSON.stringify(mockThemeConfig));

      await themeManager.loadTheme('default');
      const templatePath = themeManager.getTemplatePath('post');

      expect(templatePath).toContain('default');
      expect(templatePath).toContain('post.astro');
    });

    it('should throw error if template not found', async () => {
      const fs = await import('fs/promises');
      const mockThemeConfig: ThemeConfig = {
        name: 'default',
        version: '1.0.0',
        description: 'Default theme',
        author: 'Test',
        templates: {
          layout: 'templates/layout.astro',
          post: 'templates/post.astro',
          list: 'templates/list.astro',
        },
        styles: {
          main: 'styles/main.css',
        },
      };

      vi.mocked(fs.default.readFile).mockResolvedValue(JSON.stringify(mockThemeConfig));

      await themeManager.loadTheme('default');

      expect(() => themeManager.getTemplatePath('nonexistent')).toThrow();
    });

    it('should throw error if no theme loaded', () => {
      expect(() => themeManager.getTemplatePath('post')).toThrow();
    });
  });

  describe('theme settings', () => {
    it('should access theme settings', async () => {
      const fs = await import('fs/promises');
      const mockThemeConfig: ThemeConfig = {
        name: 'default',
        version: '1.0.0',
        description: 'Default theme',
        author: 'Test',
        templates: {
          layout: 'templates/layout.astro',
          post: 'templates/post.astro',
          list: 'templates/list.astro',
        },
        styles: {
          main: 'styles/main.css',
        },
        settings: {
          logo: '/logo.png',
          colors: {
            primary: '#ff0000',
          },
        },
      };

      vi.mocked(fs.default.readFile).mockResolvedValue(JSON.stringify(mockThemeConfig));

      await themeManager.loadTheme('default');
      const theme = themeManager.getActiveTheme();

      expect(theme?.settings?.logo).toBe('/logo.png');
      expect(theme?.settings?.colors?.primary).toBe('#ff0000');
    });
  });

  describe('template caching', () => {
    it('should cache loaded templates', async () => {
      const fs = await import('fs/promises');
      const mockThemeConfig: ThemeConfig = {
        name: 'default',
        version: '1.0.0',
        description: 'Default theme',
        author: 'Test',
        templates: {
          layout: 'templates/layout.astro',
          post: 'templates/post.astro',
          list: 'templates/list.astro',
        },
        styles: {
          main: 'styles/main.css',
        },
      };

      vi.mocked(fs.default.readFile).mockResolvedValue(JSON.stringify(mockThemeConfig));

      await themeManager.loadTheme('default');
      themeManager.getTemplatePath('post');
      themeManager.getTemplatePath('post');

      // readFile should only be called once for theme.json
      expect(fs.default.readFile).toHaveBeenCalledTimes(1);
    });
  });
});
