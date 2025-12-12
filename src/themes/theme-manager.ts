import type { Theme, ThemeConfig } from './types';
import { readFile } from 'fs/promises';
import { join } from 'path';

export class ThemeManager {
  private themePath: string;
  private activeTheme: Theme | null = null;

  constructor(themePath: string) {
    this.themePath = themePath;
  }

  /**
   * Load a theme by name
   */
  async loadTheme(themeName: string): Promise<Theme> {
    const themeDir = join(this.themePath, themeName);
    const configPath = join(themeDir, 'theme.json');

    try {
      const configContent = await readFile(configPath, 'utf-8');
      const config: ThemeConfig = JSON.parse(configContent);

      this.activeTheme = {
        name: themeName,
        version: config.version || '1.0.0',
        templates: this.loadTemplates(themeDir),
        assets: this.loadAssets(themeDir),
        config,
      };

      return this.activeTheme;
    } catch (error) {
      throw new Error(`Failed to load theme: ${themeName}`);
    }
  }

  /**
   * Get the currently active theme
   */
  getActiveTheme(): Theme | null {
    return this.activeTheme;
  }

  /**
   * Load theme templates
   */
  private loadTemplates(themeDir: string): Theme['templates'] {
    const templatesDir = join(themeDir, 'templates');
    
    return {
      layout: join(templatesDir, 'layout.astro'),
      post: join(templatesDir, 'post.astro'),
      list: join(templatesDir, 'list.astro'),
      archive: join(templatesDir, 'archive.astro'),
      category: join(templatesDir, 'category.astro'),
      tag: join(templatesDir, 'tag.astro'),
      author: join(templatesDir, 'author.astro'),
      search: join(templatesDir, 'search.astro'),
      notFound: join(templatesDir, '404.astro'),
    };
  }

  /**
   * Load theme assets
   */
  private loadAssets(themeDir: string): Theme['assets'] {
    return {
      styles: [join(themeDir, 'styles', 'main.css')],
      scripts: [join(themeDir, 'scripts', 'main.js')],
      images: [],
      fonts: [],
    };
  }

  /**
   * Get theme configuration
   */
  getThemeConfig(): ThemeConfig | null {
    return this.activeTheme?.config || null;
  }
}

export function createThemeManager(themePath: string): ThemeManager {
  return new ThemeManager(themePath);
}
