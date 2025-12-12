import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ContentLoader } from '../../src/blog-engine/content-loader';
import type { BlogPost } from '../../src/blog-engine/types';

// Mock filesystem
vi.mock('fs/promises', () => ({
  default: {
    readdir: vi.fn(),
    readFile: vi.fn(),
  },
}));

describe('ContentLoader', () => {
  let contentLoader: ContentLoader;

  beforeEach(() => {
    contentLoader = new ContentLoader('content/posts');
    vi.clearAllMocks();
  });

  describe('loadPost', () => {
    it('should load and cache a post', async () => {
      const slug = 'test-post';
      
      // Mock file reading
      const fs = await import('fs/promises');
      vi.mocked(fs.default.readFile).mockResolvedValue(`---
title: Test Post
date: 2025-01-15
author: Test Author
tags: [test, demo]
categories: [testing]
---

# Test Content

This is a test post.`);

      const post = await contentLoader.loadPost(slug);

      expect(post).toBeDefined();
      expect(post.slug).toBe(slug);
      expect(post.title).toBe('Test Post');
      expect(post.author).toBe('Test Author');

      // Should use cache on second call
      const cachedPost = await contentLoader.loadPost(slug);
      expect(cachedPost).toBe(post);
      expect(fs.default.readFile).toHaveBeenCalledTimes(1);
    });

    it('should throw error for non-existent post', async () => {
      const fs = await import('fs/promises');
      vi.mocked(fs.default.readFile).mockRejectedValue(new Error('ENOENT'));

      await expect(contentLoader.loadPost('non-existent')).rejects.toThrow();
    });
  });

  describe('getPublishedPosts', () => {
    it('should return only published posts', async () => {
      const fs = await import('fs/promises');
      
      // Mock directory listing
      vi.mocked(fs.default.readdir).mockResolvedValue([
        'post1.md',
        'post2.md',
        'draft.md',
      ] as any);

      // Mock file reading
      vi.mocked(fs.default.readFile)
        .mockResolvedValueOnce(`---
title: Published Post 1
date: 2025-01-15
published: true
---
Content 1`)
        .mockResolvedValueOnce(`---
title: Published Post 2
date: 2025-01-14
published: true
---
Content 2`)
        .mockResolvedValueOnce(`---
title: Draft Post
date: 2025-01-16
published: false
---
Draft content`);

      const posts = await contentLoader.getPublishedPosts();

      expect(posts).toHaveLength(2);
      expect(posts[0].title).toBe('Published Post 1');
      expect(posts[1].title).toBe('Published Post 2');
    });

    it('should sort posts by date descending', async () => {
      const fs = await import('fs/promises');
      
      vi.mocked(fs.default.readdir).mockResolvedValue([
        'old.md',
        'new.md',
      ] as any);

      vi.mocked(fs.default.readFile)
        .mockResolvedValueOnce(`---
title: Old Post
date: 2025-01-10
---
Old`)
        .mockResolvedValueOnce(`---
title: New Post
date: 2025-01-20
---
New`);

      const posts = await contentLoader.getPublishedPosts();

      expect(posts[0].title).toBe('New Post');
      expect(posts[1].title).toBe('Old Post');
    });
  });

  describe('getPostsByCategory', () => {
    it('should filter posts by category', async () => {
      const fs = await import('fs/promises');
      
      vi.mocked(fs.default.readdir).mockResolvedValue([
        'post1.md',
        'post2.md',
      ] as any);

      vi.mocked(fs.default.readFile)
        .mockResolvedValueOnce(`---
title: Tutorial Post
categories: [tutorials]
---
Tutorial`)
        .mockResolvedValueOnce(`---
title: News Post
categories: [news]
---
News`);

      const posts = await contentLoader.getPostsByCategory('tutorials');

      expect(posts).toHaveLength(1);
      expect(posts[0].title).toBe('Tutorial Post');
    });
  });

  describe('getPostsByTag', () => {
    it('should filter posts by tag', async () => {
      const fs = await import('fs/promises');
      
      vi.mocked(fs.default.readdir).mockResolvedValue([
        'post1.md',
        'post2.md',
      ] as any);

      vi.mocked(fs.default.readFile)
        .mockResolvedValueOnce(`---
title: Azure Post
tags: [azure, cloud]
---
Azure`)
        .mockResolvedValueOnce(`---
title: React Post
tags: [react, frontend]
---
React`);

      const posts = await contentLoader.getPostsByTag('azure');

      expect(posts).toHaveLength(1);
      expect(posts[0].title).toBe('Azure Post');
    });
  });

  describe('getFeaturedPosts', () => {
    it('should return only featured posts', async () => {
      const fs = await import('fs/promises');
      
      vi.mocked(fs.default.readdir).mockResolvedValue([
        'post1.md',
        'post2.md',
        'post3.md',
      ] as any);

      vi.mocked(fs.default.readFile)
        .mockResolvedValueOnce(`---
title: Featured Post 1
featured: true
---
Featured 1`)
        .mockResolvedValueOnce(`---
title: Regular Post
---
Regular`)
        .mockResolvedValueOnce(`---
title: Featured Post 2
featured: true
---
Featured 2`);

      const posts = await contentLoader.getFeaturedPosts();

      expect(posts).toHaveLength(2);
      expect(posts[0].title).toBe('Featured Post 1');
      expect(posts[1].title).toBe('Featured Post 2');
    });
  });

  describe('cache management', () => {
    it('should clear cache', async () => {
      const fs = await import('fs/promises');
      vi.mocked(fs.default.readFile).mockResolvedValue(`---
title: Test
---
Content`);

      await contentLoader.loadPost('test');
      contentLoader.clearCache();

      await contentLoader.loadPost('test');

      expect(fs.default.readFile).toHaveBeenCalledTimes(2);
    });
  });
});
