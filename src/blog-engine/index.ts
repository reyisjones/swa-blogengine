import type { BlogPost, BlogConfig } from './types';
import { ContentLoader } from './content-loader';

export class BlogEngine {
  private contentLoader: ContentLoader;
  private config: BlogConfig;

  constructor(config: BlogConfig, contentPath: string) {
    this.config = config;
    this.contentLoader = new ContentLoader(contentPath);
  }

  /**
   * Get all published posts
   */
  async getAllPosts(): Promise<BlogPost[]> {
    return this.contentLoader.getPublishedPosts();
  }

  /**
   * Get a single post by slug
   */
  async getPost(slug: string): Promise<BlogPost | null> {
    return this.contentLoader.loadPost(slug);
  }

  /**
   * Get paginated posts
   */
  async getPaginatedPosts(
    page: number = 1,
    perPage?: number
  ): Promise<{ posts: BlogPost[]; total: number; pages: number }> {
    const postsPerPage = perPage || this.config.postsPerPage;
    const allPosts = await this.contentLoader.getPostsSortedByDate();
    const total = allPosts.length;
    const pages = Math.ceil(total / postsPerPage);
    const start = (page - 1) * postsPerPage;
    const end = start + postsPerPage;
    const posts = allPosts.slice(start, end);

    return { posts, total, pages };
  }

  /**
   * Get posts by category
   */
  async getPostsByCategory(category: string): Promise<BlogPost[]> {
    return this.contentLoader.getPostsByCategory(category);
  }

  /**
   * Get posts by tag
   */
  async getPostsByTag(tag: string): Promise<BlogPost[]> {
    return this.contentLoader.getPostsByTag(tag);
  }

  /**
   * Get featured posts
   */
  async getFeaturedPosts(): Promise<BlogPost[]> {
    return this.contentLoader.getFeaturedPosts();
  }

  /**
   * Get recent posts
   */
  async getRecentPosts(limit: number = 5): Promise<BlogPost[]> {
    return this.contentLoader.getPostsSortedByDate(limit);
  }

  /**
   * Get all categories
   */
  async getCategories(): Promise<string[]> {
    return this.contentLoader.getAllCategories();
  }

  /**
   * Get all tags
   */
  async getTags(): Promise<string[]> {
    return this.contentLoader.getAllTags();
  }

  /**
   * Search posts by query
   */
  async searchPosts(query: string): Promise<BlogPost[]> {
    const allPosts = await this.getAllPosts();
    const lowerQuery = query.toLowerCase();

    return allPosts.filter((post) => {
      return (
        post.title.toLowerCase().includes(lowerQuery) ||
        post.description.toLowerCase().includes(lowerQuery) ||
        post.content.toLowerCase().includes(lowerQuery) ||
        post.tags.some((tag) => tag.toLowerCase().includes(lowerQuery)) ||
        post.categories.some((cat) => cat.toLowerCase().includes(lowerQuery))
      );
    });
  }

  /**
   * Get blog configuration
   */
  getConfig(): BlogConfig {
    return this.config;
  }

  /**
   * Clear content cache
   */
  clearCache(): void {
    this.contentLoader.clearCache();
  }
}

// Export factory function
export function createBlogEngine(config: BlogConfig, contentPath: string): BlogEngine {
  return new BlogEngine(config, contentPath);
}
