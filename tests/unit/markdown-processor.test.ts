import { describe, it, expect, beforeEach } from 'vitest';
import { MarkdownProcessor } from '../../src/blog-engine/markdown-processor';

describe('MarkdownProcessor', () => {
  let processor: MarkdownProcessor;

  beforeEach(() => {
    processor = new MarkdownProcessor();
  });

  describe('parseMarkdown', () => {
    it('should parse valid frontmatter and content', () => {
      const markdown = `---
title: "Test Post"
description: "Test description"
author: "John Doe"
date: "2025-01-15"
tags: ["test", "blog"]
categories: ["tech"]
---

# Hello World

This is a test post.`;

      const result = processor.parseMarkdown(markdown);

      expect(result.metadata.title).toBe('Test Post');
      expect(result.metadata.author).toBe('John Doe');
      expect(result.metadata.tags).toEqual(['test', 'blog']);
      expect(result.content).toContain('# Hello World');
    });

    it('should throw error for invalid metadata', () => {
      const markdown = `---
title: ""
author: "John"
---

Content`;

      expect(() => processor.parseMarkdown(markdown)).toThrow();
    });

    it('should handle missing optional fields', () => {
      const markdown = `---
title: "Minimal Post"
author: "Jane"
date: "2025-01-15"
---

Content`;

      const result = processor.parseMarkdown(markdown);

      expect(result.metadata.tags).toEqual([]);
      expect(result.metadata.categories).toEqual([]);
      expect(result.metadata.featured).toBe(false);
      expect(result.metadata.draft).toBe(false);
    });
  });

  describe('markdownToHtml', () => {
    it('should convert markdown to HTML', async () => {
      const markdown = '# Hello\n\nThis is **bold** text.';
      const html = await processor.markdownToHtml(markdown);

      expect(html).toContain('<h1');
      expect(html).toContain('<strong>');
      expect(html).toContain('bold');
    });

    it('should sanitize dangerous HTML', async () => {
      const markdown = '<script>alert("xss")</script>\n\n# Safe Content';
      const html = await processor.markdownToHtml(markdown);

      expect(html).not.toContain('<script>');
      expect(html).toContain('Safe Content');
    });

    it('should allow safe HTML tags', async () => {
      const markdown = '# Title\n\n<img src="https://example.com/img.jpg" alt="Test">';
      const html = await processor.markdownToHtml(markdown);

      expect(html).toContain('<img');
      expect(html).toContain('src="https://example.com/img.jpg"');
    });
  });

  describe('sanitizeHtml', () => {
    it('should remove script tags', () => {
      const dirty = '<p>Safe</p><script>alert("xss")</script>';
      const clean = processor.sanitizeHtml(dirty);

      expect(clean).toContain('<p>');
      expect(clean).not.toContain('<script>');
    });

    it('should remove onclick attributes', () => {
      const dirty = '<a href="#" onclick="alert(1)">Link</a>';
      const clean = processor.sanitizeHtml(dirty);

      expect(clean).not.toContain('onclick');
    });

    it('should preserve safe attributes', () => {
      const html = '<a href="https://example.com" title="Example">Link</a>';
      const clean = processor.sanitizeHtml(html);

      expect(clean).toContain('href="https://example.com"');
      expect(clean).toContain('title="Example"');
    });
  });

  describe('extractExcerpt', () => {
    it('should extract plain text from markdown', () => {
      const content = '# Title\n\nThis is **bold** and this is *italic* text.';
      const excerpt = processor.extractExcerpt(content, 50);

      expect(excerpt).not.toContain('**');
      expect(excerpt).not.toContain('*');
      expect(excerpt).not.toContain('#');
      expect(excerpt).toContain('Title');
    });

    it('should truncate long content', () => {
      const content = 'A'.repeat(300);
      const excerpt = processor.extractExcerpt(content, 100);

      expect(excerpt.length).toBeLessThanOrEqual(104); // 100 + '...'
      expect(excerpt).toContain('...');
    });

    it('should not truncate short content', () => {
      const content = 'Short content';
      const excerpt = processor.extractExcerpt(content, 100);

      expect(excerpt).toBe('Short content');
      expect(excerpt).not.toContain('...');
    });
  });

  describe('calculateReadingTime', () => {
    it('should calculate reading time correctly', () => {
      const content = 'word '.repeat(200); // 200 words
      const time = processor.calculateReadingTime(content);

      expect(time).toBe(1); // 1 minute
    });

    it('should round up reading time', () => {
      const content = 'word '.repeat(250); // 250 words
      const time = processor.calculateReadingTime(content);

      expect(time).toBe(2); // Rounded up to 2 minutes
    });

    it('should handle empty content', () => {
      const time = processor.calculateReadingTime('');

      expect(time).toBe(0);
    });
  });

  describe('processPost', () => {
    it('should process a complete blog post', async () => {
      const markdown = `---
title: "Complete Post"
author: "John Doe"
date: "2025-01-15"
tags: ["test"]
---

# Introduction

This is a test post with **bold** text.`;

      const post = await processor.processPost('test-slug', markdown);

      expect(post.slug).toBe('test-slug');
      expect(post.title).toBe('Complete Post');
      expect(post.author).toBe('John Doe');
      expect(post.tags).toEqual(['test']);
      expect(post.content).toContain('<h1');
      expect(post.content).toContain('<strong>');
      expect(post.excerpt).toBeTruthy();
      expect(post.readingTime).toBeGreaterThan(0);
    });
  });
});
