import { describe, it, expect, beforeEach } from 'vitest';
import { FeedGenerator } from '../../src/blog-engine/feed-generator';
import type { BlogPost, BlogConfig } from '../../src/blog-engine/types';

describe('FeedGenerator', () => {
  let generator: FeedGenerator;
  let config: BlogConfig;
  let mockPosts: BlogPost[];

  beforeEach(() => {
    config = {
      title: 'Test Blog',
      description: 'A test blog for unit tests',
      author: 'Test Author',
      url: 'https://test-blog.com',
      postsPerPage: 10,
      enableComments: false,
      enableSearch: true,
      enableAnalytics: false,
    };

    generator = new FeedGenerator(config);

    mockPosts = [
      {
        slug: 'test-post-1',
        title: 'Test Post 1',
        description: 'First test post',
        author: 'John Doe',
        date: new Date('2025-01-15'),
        tags: ['test', 'blog'],
        categories: ['tutorials'],
        featured: true,
        draft: false,
        content: '<p>This is the first test post</p>',
        excerpt: 'First test post',
        readingTime: 5,
        metadata: {},
      },
      {
        slug: 'test-post-2',
        title: 'Test Post 2 & Special Chars',
        description: 'Second test post with <html>',
        author: 'Jane Smith',
        date: new Date('2025-01-10'),
        updated: new Date('2025-01-12'),
        tags: ['test'],
        categories: ['news'],
        featured: false,
        draft: false,
        content: '<p>This is the second test post</p>',
        excerpt: 'Second test post',
        readingTime: 3,
        metadata: {},
      },
    ];
  });

  describe('generateRSS', () => {
    it('should generate valid RSS 2.0 feed', () => {
      const rss = generator.generateRSS(mockPosts);

      expect(rss).toContain('<?xml version="1.0"');
      expect(rss).toContain('<rss version="2.0"');
      expect(rss).toContain('<title>Test Blog</title>');
      expect(rss).toContain('<description>A test blog for unit tests</description>');
    });

    it('should include all posts in RSS', () => {
      const rss = generator.generateRSS(mockPosts);

      expect(rss).toContain('Test Post 1');
      expect(rss).toContain('Test Post 2');
      expect(rss).toContain('test-post-1');
      expect(rss).toContain('test-post-2');
    });

    it('should escape XML special characters in RSS', () => {
      const rss = generator.generateRSS(mockPosts);

      expect(rss).toContain('&amp;'); // From "Post 2 & Special"
      expect(rss).toContain('&lt;html&gt;'); // From "<html>"
    });

    it('should respect limit parameter', () => {
      const rss = generator.generateRSS(mockPosts, 1);
      const itemCount = (rss.match(/<item>/g) || []).length;

      expect(itemCount).toBe(1);
    });

    it('should include categories and tags', () => {
      const rss = generator.generateRSS(mockPosts);

      expect(rss).toContain('<category>tutorials</category>');
      expect(rss).toContain('<category domain="tag">test</category>');
    });
  });

  describe('generateAtom', () => {
    it('should generate valid Atom 1.0 feed', () => {
      const atom = generator.generateAtom(mockPosts);

      expect(atom).toContain('<?xml version="1.0"');
      expect(atom).toContain('<feed xmlns="http://www.w3.org/2005/Atom">');
      expect(atom).toContain('<title>Test Blog</title>');
      expect(atom).toContain('<subtitle>A test blog for unit tests</subtitle>');
    });

    it('should include all entries in Atom', () => {
      const atom = generator.generateAtom(mockPosts);

      expect(atom).toContain('Test Post 1');
      expect(atom).toContain('Test Post 2');
    });

    it('should include published and updated dates', () => {
      const atom = generator.generateAtom(mockPosts);

      expect(atom).toContain('<published>');
      expect(atom).toContain('<updated>');
    });

    it('should escape XML special characters in Atom', () => {
      const atom = generator.generateAtom(mockPosts);

      expect(atom).toContain('&amp;');
      expect(atom).toContain('&lt;html&gt;');
    });

    it('should include author information', () => {
      const atom = generator.generateAtom(mockPosts);

      expect(atom).toContain('<author>');
      expect(atom).toContain('<name>John Doe</name>');
    });
  });

  describe('generateJSON', () => {
    it('should generate valid JSON Feed', () => {
      const json = generator.generateJSON(mockPosts);
      const feed = JSON.parse(json);

      expect(feed.version).toBe('https://jsonfeed.org/version/1.1');
      expect(feed.title).toBe('Test Blog');
      expect(feed.description).toBe('A test blog for unit tests');
    });

    it('should include all items in JSON feed', () => {
      const json = generator.generateJSON(mockPosts);
      const feed = JSON.parse(json);

      expect(feed.items).toHaveLength(2);
      expect(feed.items[0].title).toBe('Test Post 1');
      expect(feed.items[1].title).toBe('Test Post 2 & Special Chars');
    });

    it('should include proper URLs', () => {
      const json = generator.generateJSON(mockPosts);
      const feed = JSON.parse(json);

      expect(feed.home_page_url).toBe('https://test-blog.com');
      expect(feed.items[0].url).toBe('https://test-blog.com/blog/test-post-1');
    });

    it('should include tags and categories', () => {
      const json = generator.generateJSON(mockPosts);
      const feed = JSON.parse(json);

      expect(feed.items[0].tags).toContain('tutorials');
      expect(feed.items[0].tags).toContain('test');
    });

    it('should handle updated dates', () => {
      const json = generator.generateJSON(mockPosts);
      const feed = JSON.parse(json);

      expect(feed.items[1].date_modified).not.toBe(feed.items[1].date_published);
    });
  });

  describe('edge cases', () => {
    it('should handle empty posts array', () => {
      const rss = generator.generateRSS([]);
      expect(rss).toContain('<channel>');
      expect(rss).not.toContain('<item>');
    });

    it('should handle posts without categories', () => {
      const postWithoutCats = {
        ...mockPosts[0],
        categories: [],
        tags: [],
      };

      const rss = generator.generateRSS([postWithoutCats]);
      expect(rss).toBeTruthy();
    });

    it('should handle special characters in all fields', () => {
      const specialPost = {
        ...mockPosts[0],
        title: 'Title with <>&"\' special chars',
        description: 'Description with <>&"\' special chars',
        author: 'Author & Co.',
      };

      const rss = generator.generateRSS([specialPost]);
      expect(rss).toContain('&lt;');
      expect(rss).toContain('&gt;');
      expect(rss).toContain('&amp;');
      expect(rss).toContain('&quot;');
      expect(rss).toContain('&apos;');
    });
  });
});
