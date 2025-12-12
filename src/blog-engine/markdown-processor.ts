import matter from 'gray-matter';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { z } from 'zod';
import type { BlogMetadata, BlogPost } from './types';

// Validation schema for blog metadata
const metadataSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(500).optional(),
  author: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  tags: z.array(z.string()).default([]),
  categories: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  coverImage: z.string().url().optional(),
});

export class MarkdownProcessor {
  private sanitizeOptions = {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'h3']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'title', 'width', 'height'],
      a: ['href', 'title', 'target', 'rel'],
      code: ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
  };

  /**
   * Parse markdown file content and extract metadata
   */
  parseMarkdown(content: string): { metadata: BlogMetadata; content: string } {
    const { data, content: rawContent } = matter(content);
    
    // Validate metadata
    const metadata = metadataSchema.parse(data) as BlogMetadata;
    
    return { metadata, content: rawContent };
  }

  /**
   * Convert markdown to HTML
   */
  async markdownToHtml(markdown: string): Promise<string> {
    const html = await marked(markdown);
    return this.sanitizeHtml(html);
  }

  /**
   * Sanitize HTML to prevent XSS
   */
  sanitizeHtml(html: string): string {
    return sanitizeHtml(html, this.sanitizeOptions);
  }

  /**
   * Extract excerpt from content
   */
  extractExcerpt(content: string, maxLength: number = 200): string {
    // Remove markdown formatting
    const plain = content
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/\[(.+?)\]\(.+?\)/g, '$1')
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`(.+?)`/g, '$1')
      .trim();

    if (plain.length <= maxLength) {
      return plain;
    }

    return plain.substring(0, maxLength).trim() + '...';
  }

  /**
   * Calculate reading time in minutes
   */
  calculateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const words = content.trim().split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  }

  /**
   * Process a complete blog post
   */
  async processPost(
    slug: string,
    content: string,
    metadata?: Record<string, unknown>
  ): Promise<BlogPost> {
    const { metadata: parsedMeta, content: rawContent } = this.parseMarkdown(content);
    
    const htmlContent = await this.markdownToHtml(rawContent);
    const excerpt = this.extractExcerpt(rawContent);
    const readingTime = this.calculateReadingTime(rawContent);

    return {
      slug,
      title: parsedMeta.title,
      description: parsedMeta.description || excerpt,
      author: parsedMeta.author,
      date: new Date(parsedMeta.date),
      updated: parsedMeta.updated ? new Date(parsedMeta.updated) : undefined,
      tags: parsedMeta.tags || [],
      categories: parsedMeta.categories || [],
      featured: parsedMeta.featured || false,
      draft: parsedMeta.draft || false,
      content: htmlContent,
      excerpt,
      readingTime,
      coverImage: parsedMeta.coverImage,
      metadata: metadata || {},
    };
  }
}
