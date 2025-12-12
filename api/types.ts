// Azure Functions API Types

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface SearchRequest {
  query: string;
  limit?: number;
  offset?: number;
  filters?: {
    tags?: string[];
    categories?: string[];
    authors?: string[];
    dateFrom?: string;
    dateTo?: string;
  };
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  limit: number;
  offset: number;
}

export interface SearchResult {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  tags: string[];
  categories: string[];
  url: string;
  score: number;
}

export interface FeedRequest {
  format: 'rss' | 'atom';
  limit?: number;
}

export interface AdminStatsResponse {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalViews: number;
  uniqueVisitors: number;
  averageReadTime: number;
  topPosts: Array<{
    slug: string;
    title: string;
    views: number;
  }>;
}
