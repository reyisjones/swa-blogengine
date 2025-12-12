import FlexSearch from 'flexsearch';
import type { BlogPost } from '@blog-engine/types';
import type { SearchIndex } from '@blog-engine/types';

export class SearchEngine {
  private index: FlexSearch.Index;
  private documents: Map<string, SearchIndex>;

  constructor() {
    this.index = new FlexSearch.Index({
      tokenize: 'forward',
      cache: 100,
      resolution: 9,
      context: {
        depth: 3,
        bidirectional: true,
      },
    });
    this.documents = new Map();
  }

  /**
   * Index blog posts for search
   */
  async indexPosts(posts: BlogPost[]): Promise<void> {
    for (const post of posts) {
      const searchDoc: SearchIndex = {
        id: post.slug,
        title: post.title,
        content: this.stripHtml(post.content),
        tags: post.tags,
        categories: post.categories,
        date: post.date.toISOString(),
        url: `/blog/${post.slug}`,
      };

      // Create searchable text
      const searchableText = [
        searchDoc.title,
        searchDoc.content,
        searchDoc.tags.join(' '),
        searchDoc.categories.join(' '),
      ].join(' ');

      // Add to index
      this.index.add(post.slug, searchableText);
      this.documents.set(post.slug, searchDoc);
    }
  }

  /**
   * Search for posts
   */
  async search(query: string, options?: {
    limit?: number;
    offset?: number;
    tags?: string[];
    categories?: string[];
  }): Promise<SearchIndex[]> {
    const { limit = 10, offset = 0, tags, categories } = options || {};

    // Perform search
    const results = this.index.search(query, { limit: limit + offset });
    
    // Get documents
    let docs = results
      .map((id: any) => this.documents.get(id as string))
      .filter((doc: any): doc is SearchIndex => doc !== undefined);

    // Apply filters
    if (tags && tags.length > 0) {
      docs = docs.filter((doc: SearchIndex) => 
        tags.some((tag: string) => doc.tags.includes(tag))
      );
    }

    if (categories && categories.length > 0) {
      docs = docs.filter((doc: SearchIndex) =>
        categories.some((cat: string) => doc.categories.includes(cat))
      );
    }

    // Apply pagination
    return docs.slice(offset, offset + limit);
  }

  /**
   * Get suggestions for autocomplete
   */
  async suggest(query: string, limit: number = 5): Promise<string[]> {
    if (!query || query.length < 2) {
      return [];
    }

    const results = this.index.search(query, { limit });
    return results
      .map((id: any) => this.documents.get(id as string)?.title)
      .filter((title: any): title is string => title !== undefined);
  }

  /**
   * Clear the search index
   */
  clear(): void {
    this.index.clear();
    this.documents.clear();
  }

  /**
   * Export index for caching
   */
  async export(): Promise<string> {
    const data = {
      index: await this.index.export(),
      documents: Array.from(this.documents.entries()),
    };
    return JSON.stringify(data);
  }

  /**
   * Import index from cache
   */
  async import(data: string): Promise<void> {
    const parsed = JSON.parse(data);
    await this.index.import(parsed.index);
    this.documents = new Map(parsed.documents);
  }

  /**
   * Strip HTML tags from content
   */
  private stripHtml(html: string): string {
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Get index statistics
   */
  getStats(): { totalDocuments: number; indexed: boolean } {
    return {
      totalDocuments: this.documents.size,
      indexed: this.documents.size > 0,
    };
  }
}

export function createSearchEngine(): SearchEngine {
  return new SearchEngine();
}
