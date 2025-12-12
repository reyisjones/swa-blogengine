import { describe, it, expect, beforeEach } from 'vitest';
import { SearchEngine } from '../../src/blog-engine/search-engine';
import type { BlogPost } from '../../src/blog-engine/types';

describe('SearchEngine', () => {
  let searchEngine: SearchEngine;
  let mockPosts: BlogPost[];

  beforeEach(() => {
    searchEngine = new SearchEngine();

    mockPosts = [
      {
        slug: 'azure-functions',
        title: 'Azure Functions Tutorial',
        description: 'Learn about Azure Functions',
        author: 'John Doe',
        date: new Date('2025-01-15'),
        tags: ['azure', 'serverless'],
        categories: ['tutorials'],
        featured: true,
        draft: false,
        content: '<p>Azure Functions are serverless compute solutions</p>',
        excerpt: 'Learn about Azure Functions',
        readingTime: 5,
        metadata: {},
      },
      {
        slug: 'typescript-guide',
        title: 'TypeScript Best Practices',
        description: 'TypeScript coding guidelines',
        author: 'Jane Smith',
        date: new Date('2025-01-10'),
        tags: ['typescript', 'javascript'],
        categories: ['best-practices'],
        featured: false,
        draft: false,
        content: '<p>TypeScript provides type safety for JavaScript</p>',
        excerpt: 'TypeScript coding guidelines',
        readingTime: 7,
        metadata: {},
      },
    ];
  });

  describe('indexPosts', () => {
    it('should index blog posts', async () => {
      await searchEngine.indexPosts(mockPosts);

      const stats = searchEngine.getStats();
      expect(stats.totalDocuments).toBe(2);
      expect(stats.indexed).toBe(true);
    });

    it('should strip HTML from content', async () => {
      await searchEngine.indexPosts(mockPosts);

      const results = await searchEngine.search('serverless');
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('search', () => {
    beforeEach(async () => {
      await searchEngine.indexPosts(mockPosts);
    });

    it('should find posts by title', async () => {
      const results = await searchEngine.search('Azure');

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].title).toContain('Azure');
    });

    it('should find posts by content', async () => {
      const results = await searchEngine.search('serverless');

      expect(results.length).toBeGreaterThan(0);
    });

    it('should find posts by tags', async () => {
      const results = await searchEngine.search('typescript');

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].tags).toContain('typescript');
    });

    it('should filter by tags', async () => {
      const results = await searchEngine.search('', {
        tags: ['azure'],
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results.every(r => r.tags.includes('azure'))).toBe(true);
    });

    it('should filter by categories', async () => {
      const results = await searchEngine.search('', {
        categories: ['tutorials'],
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results.every(r => r.categories.includes('tutorials'))).toBe(true);
    });

    it('should respect limit option', async () => {
      const results = await searchEngine.search('', { limit: 1 });

      expect(results.length).toBeLessThanOrEqual(1);
    });

    it('should handle offset for pagination', async () => {
      const page1 = await searchEngine.search('', { limit: 1, offset: 0 });
      const page2 = await searchEngine.search('', { limit: 1, offset: 1 });

      if (page1.length > 0 && page2.length > 0) {
        expect(page1[0].id).not.toBe(page2[0].id);
      }
    });

    it('should return empty array for no results', async () => {
      const results = await searchEngine.search('nonexistentquery12345');

      expect(results).toEqual([]);
    });
  });

  describe('suggest', () => {
    beforeEach(async () => {
      await searchEngine.indexPosts(mockPosts);
    });

    it('should provide suggestions', async () => {
      const suggestions = await searchEngine.suggest('Azure');

      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions[0]).toContain('Azure');
    });

    it('should return empty for short queries', async () => {
      const suggestions = await searchEngine.suggest('A');

      expect(suggestions).toEqual([]);
    });

    it('should respect limit', async () => {
      const suggestions = await searchEngine.suggest('type', 1);

      expect(suggestions.length).toBeLessThanOrEqual(1);
    });
  });

  describe('export and import', () => {
    it('should export and import index', async () => {
      await searchEngine.indexPosts(mockPosts);

      const exported = await searchEngine.export();
      expect(exported).toBeTruthy();

      const newEngine = new SearchEngine();
      await newEngine.import(exported);

      const stats = newEngine.getStats();
      expect(stats.totalDocuments).toBe(2);
    });
  });

  describe('clear', () => {
    it('should clear the index', async () => {
      await searchEngine.indexPosts(mockPosts);
      expect(searchEngine.getStats().totalDocuments).toBe(2);

      searchEngine.clear();
      expect(searchEngine.getStats().totalDocuments).toBe(0);
    });
  });
});
