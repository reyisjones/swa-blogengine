// Core Blog Engine Types

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  author: string;
  date: Date;
  updated?: Date;
  tags: string[];
  categories: string[];
  featured: boolean;
  draft: boolean;
  content: string;
  excerpt: string;
  readingTime: number;
  coverImage?: string;
  metadata: Record<string, unknown>;
}

export interface BlogMetadata {
  title: string;
  description?: string;
  author: string;
  date: string;
  updated?: string;
  tags?: string[];
  categories?: string[];
  featured?: boolean;
  draft?: boolean;
  coverImage?: string;
  [key: string]: unknown;
}

export interface BlogConfig {
  title: string;
  description: string;
  author: string;
  url: string;
  postsPerPage: number;
  enableComments: boolean;
  enableSearch: boolean;
  enableAnalytics: boolean;
}

export interface ThemeConfig {
  name: string;
  version: string;
  author: string;
  description: string;
  templates: Record<string, string>;
  assets: string[];
}

export interface PluginConfig {
  name: string;
  version: string;
  author: string;
  description: string;
  hooks: string[];
  dependencies?: string[];
}

export interface ContentFilterResult {
  safe: boolean;
  confidence: number;
  categories: {
    hate: number;
    violence: number;
    sexual: number;
    selfHarm: number;
  };
  flagged: string[];
  recommendation: 'approve' | 'review' | 'block';
}

export interface SearchIndex {
  id: string;
  title: string;
  content: string;
  tags: string[];
  categories: string[];
  date: string;
  url: string;
}
