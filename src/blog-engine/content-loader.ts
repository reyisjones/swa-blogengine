import { readdir, readFile } from 'fs/promises';
import { join, basename } from 'path';
import type { BlogPost } from './types';
import { MarkdownProcessor } from './markdown-processor';

export class ContentLoader {
  private processor: MarkdownProcessor;
  private contentPath: string;
  private cache: Map<string, BlogPost> = new Map();

  constructor(contentPath: string) {
    this.contentPath = contentPath;
    this.processor = new MarkdownProcessor();
  }

  /**
   * Load all blog posts from content directory
   */
  async loadAllPosts(): Promise<BlogPost[]> {
    const files = await this.getMarkdownFiles();
    const posts = await Promise.all(
      files.map((file) => this.loadPost(file))
    );

    return posts.filter((post): post is BlogPost => post !== null);
  }

  /**
   * Load a single blog post by slug
   */
  async loadPost(slug: string): Promise<BlogPost | null> {
    // Check cache first
    if (this.cache.has(slug)) {
      return this.cache.get(slug)!;
    }

    try {
      const filePath = join(this.contentPath, `${slug}.md`);
      const content = await readFile(filePath, 'utf-8');
      const post = await this.processor.processPost(slug, content);

      // Cache the post
      this.cache.set(slug, post);

      return post;
    } catch (error) {
      console.error(`Failed to load post: ${slug}`, error);
      return null;
    }
  }

  /**
   * Get all markdown files in content directory
   */
  private async getMarkdownFiles(): Promise<string[]> {
    try {
      const files = await readdir(this.contentPath);
      return files
        .filter((file: string) => file.endsWith('.md'))
        .map((file: string) => basename(file, '.md'));
    } catch (error) {
      console.error('Failed to read content directory', error);
      return [];
    }
  }

  /**
   * Get published posts (non-draft)
   */
  async getPublishedPosts(): Promise<BlogPost[]> {
    const posts = await this.loadAllPosts();
    return posts.filter((post) => !post.draft);
  }

  /**
   * Get posts by category
   */
  async getPostsByCategory(category: string): Promise<BlogPost[]> {
    const posts = await this.getPublishedPosts();
    return posts.filter((post) =>
      post.categories.includes(category)
    );
  }

  /**
   * Get posts by tag
   */
  async getPostsByTag(tag: string): Promise<BlogPost[]> {
    const posts = await this.getPublishedPosts();
    return posts.filter((post) => post.tags.includes(tag));
  }

  /**
   * Get featured posts
   */
  async getFeaturedPosts(): Promise<BlogPost[]> {
    const posts = await this.getPublishedPosts();
    return posts.filter((post) => post.featured);
  }

  /**
   * Get posts sorted by date (newest first)
   */
  async getPostsSortedByDate(limit?: number): Promise<BlogPost[]> {
    const posts = await this.getPublishedPosts();
    const sorted = posts.sort((a, b) => b.date.getTime() - a.date.getTime());
    return limit ? sorted.slice(0, limit) : sorted;
  }

  /**
   * Get all unique categories
   */
  async getAllCategories(): Promise<string[]> {
    const posts = await this.getPublishedPosts();
    const categories = new Set<string>();
    posts.forEach((post) => {
      post.categories.forEach((cat) => categories.add(cat));
    });
    return Array.from(categories).sort();
  }

  /**
   * Get all unique tags
   */
  async getAllTags(): Promise<string[]> {
    const posts = await this.getPublishedPosts();
    const tags = new Set<string>();
    posts.forEach((post) => {
      post.tags.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags).sort();
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
  }
}
