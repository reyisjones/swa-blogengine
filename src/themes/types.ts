// Theme System Types

export interface Theme {
  name: string;
  version: string;
  templates: ThemeTemplates;
  assets: ThemeAssets;
  config: ThemeConfig;
}

export interface ThemeTemplates {
  layout: string;
  post: string;
  list: string;
  archive: string;
  category: string;
  tag: string;
  author: string;
  search: string;
  notFound: string;
}

export interface ThemeAssets {
  styles: string[];
  scripts: string[];
  images: string[];
  fonts: string[];
}

export interface ThemeConfig {
  version?: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent: string;
  };
  typography: {
    fontFamily: string;
    headingFamily: string;
    baseFontSize: string;
    lineHeight: string;
  };
  layout: {
    maxWidth: string;
    sidebar: boolean;
    columns: number;
  };
  features: {
    darkMode: boolean;
    animations: boolean;
    readingProgress: boolean;
  };
}
