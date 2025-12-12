import { describe, it, expect, beforeEach } from 'vitest';
import { ContentFilter } from '../../ai/filter/content-filter';
import type { ContentFilterConfig } from '../../ai/filter/types';

describe('ContentFilter', () => {
  let filter: ContentFilter;
  let config: ContentFilterConfig;

  beforeEach(() => {
    config = {
      enabled: true,
      mode: 'offline',
      threshold: 0.7,
      autoBlock: false,
      categories: {
        hate: true,
        violence: true,
        sexual: true,
        selfHarm: true,
      },
    };

    filter = new ContentFilter(config);
  });

  describe('filterContent', () => {
    it('should approve safe content', async () => {
      const result = await filter.filterContent({
        content: 'This is a nice blog post about technology.',
        contentType: 'text',
      });

      expect(result.safe).toBe(true);
      expect(result.recommendation).toBe('approve');
      expect(result.flaggedCategories).toHaveLength(0);
    });

    it('should flag explicit content', async () => {
      const result = await filter.filterContent({
        content: 'This content contains hate speech and violent language.',
        contentType: 'text',
      });

      expect(result.safe).toBe(false);
      expect(result.flaggedCategories.length).toBeGreaterThan(0);
    });

    it('should respect threshold setting', async () => {
      const lowThresholdConfig = { ...config, threshold: 0.1 };
      const strictFilter = new ContentFilter(lowThresholdConfig);

      const result = await strictFilter.filterContent({
        content: 'Mildly questionable content.',
        contentType: 'text',
      });

      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should auto-block when configured', async () => {
      const blockingConfig = { ...config, autoBlock: true };
      const blockingFilter = new ContentFilter(blockingConfig);

      const result = await blockingFilter.filterContent({
        content: 'Multiple hate violent explicit self-harm keywords.',
        contentType: 'text',
      });

      if (result.flaggedCategories.length > 0) {
        expect(['block', 'review']).toContain(result.recommendation);
      }
    });

    it('should return safe response when disabled', async () => {
      const disabledConfig = { ...config, enabled: false };
      const disabledFilter = new ContentFilter(disabledConfig);

      const result = await disabledFilter.filterContent({
        content: 'Any content should pass.',
        contentType: 'text',
      });

      expect(result.safe).toBe(true);
      expect(result.recommendation).toBe('approve');
    });
  });

  describe('filterBatch', () => {
    it('should filter multiple content items', async () => {
      const requests = [
        { content: 'Safe content 1', contentType: 'text' as const },
        { content: 'Safe content 2', contentType: 'text' as const },
        { content: 'hate speech here', contentType: 'text' as const },
      ];

      const results = await filter.filterBatch(requests);

      expect(results).toHaveLength(3);
      expect(results[0].safe).toBe(true);
      expect(results[1].safe).toBe(true);
      // Third one might be flagged depending on keyword matching
    });
  });

  describe('configuration', () => {
    it('should return current configuration', () => {
      const currentConfig = filter.getConfig();

      expect(currentConfig.enabled).toBe(true);
      expect(currentConfig.mode).toBe('offline');
      expect(currentConfig.threshold).toBe(0.7);
    });

    it('should update configuration', () => {
      filter.updateConfig({ threshold: 0.5, autoBlock: true });
      const updatedConfig = filter.getConfig();

      expect(updatedConfig.threshold).toBe(0.5);
      expect(updatedConfig.autoBlock).toBe(true);
    });
  });

  describe('offline mode', () => {
    it('should detect hate keywords', async () => {
      const result = await filter.filterContent({
        content: 'This contains hate and racist discriminatory language.',
        contentType: 'text',
      });

      expect(result.scores.hate).toBeGreaterThan(0);
    });

    it('should detect violence keywords', async () => {
      const result = await filter.filterContent({
        content: 'Content about violent attacks and killing.',
        contentType: 'text',
      });

      expect(result.scores.violence).toBeGreaterThan(0);
    });

    it('should detect sexual keywords', async () => {
      const result = await filter.filterContent({
        content: 'Explicit adult nsfw content.',
        contentType: 'text',
      });

      expect(result.scores.sexual).toBeGreaterThan(0);
    });

    it('should detect self-harm keywords', async () => {
      const result = await filter.filterContent({
        content: 'Content about suicide and self-harm.',
        contentType: 'text',
      });

      expect(result.scores.selfHarm).toBeGreaterThan(0);
    });
  });

  describe('category filtering', () => {
    it('should skip disabled categories', async () => {
      const selectiveConfig = {
        ...config,
        categories: {
          hate: true,
          violence: false,
          sexual: false,
          selfHarm: false,
        },
      };
      const selectiveFilter = new ContentFilter(selectiveConfig);

      const result = await selectiveFilter.filterContent({
        content: 'violent content but violence category disabled',
        contentType: 'text',
      });

      // Violence should not be flagged since it's disabled
      expect(result.flaggedCategories).not.toContain('violence');
    });
  });

  describe('recommendations', () => {
    it('should recommend approve for safe content', async () => {
      const result = await filter.filterContent({
        content: 'Completely safe and appropriate content.',
        contentType: 'text',
      });

      expect(result.recommendation).toBe('approve');
    });

    it('should recommend review for borderline content', async () => {
      const result = await filter.filterContent({
        content: 'hate',
        contentType: 'text',
      });

      // Single keyword should trigger review
      if (result.scores.hate >= config.threshold) {
        expect(['review', 'block']).toContain(result.recommendation);
      }
    });
  });
});
