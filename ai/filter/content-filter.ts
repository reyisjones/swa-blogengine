import type {
  ContentFilterConfig,
  ContentFilterRequest,
  ContentFilterResponse,
  AzureOpenAIConfig,
  ContentSafetyConfig,
  CategoryScores,
  FilterRecommendation,
} from './types';

export class ContentFilter {
  private config: ContentFilterConfig;
  private azureConfig?: AzureOpenAIConfig;
  private safetyConfig?: ContentSafetyConfig;

  constructor(
    config: ContentFilterConfig,
    azureConfig?: AzureOpenAIConfig,
    safetyConfig?: ContentSafetyConfig
  ) {
    this.config = config;
    this.azureConfig = azureConfig;
    this.safetyConfig = safetyConfig;
  }

  /**
   * Filter content for explicit material
   */
  async filterContent(request: ContentFilterRequest): Promise<ContentFilterResponse> {
    if (!this.config.enabled) {
      return this.createSafeResponse();
    }

    try {
      let response: ContentFilterResponse;

      switch (this.config.mode) {
        case 'online':
          response = await this.filterOnline(request);
          break;
        case 'offline':
          response = await this.filterOffline(request);
          break;
        case 'hybrid':
          response = await this.filterHybrid(request);
          break;
        default:
          response = this.createSafeResponse();
      }

      return this.applyThreshold(response);
    } catch (error) {
      console.error('Content filter error:', error);
      // Fail safe: block content if filter fails
      return this.createBlockedResponse('Filter error occurred');
    }
  }

  /**
   * Online filtering using Azure Content Safety API
   */
  private async filterOnline(request: ContentFilterRequest): Promise<ContentFilterResponse> {
    if (!this.safetyConfig) {
      throw new Error('Azure Content Safety configuration not provided');
    }

    const url = `${this.safetyConfig.endpoint}/contentsafety/text:analyze?api-version=2023-10-01`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': this.safetyConfig.apiKey,
      },
      body: JSON.stringify({
        text: request.content,
        categories: ['Hate', 'Violence', 'Sexual', 'SelfHarm'],
        outputType: 'FourSeverityLevels',
      }),
    });

    if (!response.ok) {
      throw new Error(`Azure Content Safety API error: ${response.statusText}`);
    }

    const data = await response.json();
    return this.parseAzureResponse(data);
  }

  /**
   * Offline filtering using local models
   */
  private async filterOffline(request: ContentFilterRequest): Promise<ContentFilterResponse> {
    // Simple keyword-based filtering for offline mode
    const scores = this.analyzeKeywords(request.content);
    const maxScore = Math.max(...Object.values(scores));
    const flaggedCategories = this.getFlaggedCategories(scores);

    return {
      safe: maxScore < this.config.threshold,
      confidence: 0.7, // Lower confidence for keyword-based
      scores,
      flaggedCategories,
      recommendation: this.getRecommendation(maxScore, flaggedCategories),
    };
  }

  /**
   * Hybrid filtering (try online, fallback to offline)
   */
  private async filterHybrid(request: ContentFilterRequest): Promise<ContentFilterResponse> {
    try {
      return await this.filterOnline(request);
    } catch (error) {
      console.warn('Online filter failed, falling back to offline:', error);
      return await this.filterOffline(request);
    }
  }

  /**
   * Parse Azure Content Safety API response
   */
  private parseAzureResponse(data: any): ContentFilterResponse {
    const scores: CategoryScores = {
      hate: this.normalizeScore(data.categoriesAnalysis?.find((c: any) => c.category === 'Hate')?.severity || 0),
      violence: this.normalizeScore(data.categoriesAnalysis?.find((c: any) => c.category === 'Violence')?.severity || 0),
      sexual: this.normalizeScore(data.categoriesAnalysis?.find((c: any) => c.category === 'Sexual')?.severity || 0),
      selfHarm: this.normalizeScore(data.categoriesAnalysis?.find((c: any) => c.category === 'SelfHarm')?.severity || 0),
    };

    const maxScore = Math.max(...Object.values(scores));
    const flaggedCategories = this.getFlaggedCategories(scores);

    return {
      safe: maxScore < this.config.threshold,
      confidence: 0.95,
      scores,
      flaggedCategories,
      recommendation: this.getRecommendation(maxScore, flaggedCategories),
    };
  }

  /**
   * Normalize severity score to 0-1 range
   */
  private normalizeScore(severity: number): number {
    // Azure returns 0-6, normalize to 0-1
    return severity / 6;
  }

  /**
   * Keyword-based content analysis (offline)
   */
  private analyzeKeywords(content: string): CategoryScores {
    const lowerContent = content.toLowerCase();
    
    // Simple keyword lists (in production, use comprehensive lists)
    const hateKeywords = ['hate', 'racist', 'discriminat'];
    const violenceKeywords = ['kill', 'murder', 'violent', 'attack'];
    const sexualKeywords = ['explicit', 'nsfw', 'adult'];
    const selfHarmKeywords = ['suicide', 'self-harm', 'hurt myself'];

    const countKeywords = (keywords: string[]) => {
      return keywords.filter(keyword => lowerContent.includes(keyword)).length;
    };

    return {
      hate: Math.min(countKeywords(hateKeywords) * 0.3, 1),
      violence: Math.min(countKeywords(violenceKeywords) * 0.3, 1),
      sexual: Math.min(countKeywords(sexualKeywords) * 0.3, 1),
      selfHarm: Math.min(countKeywords(selfHarmKeywords) * 0.3, 1),
    };
  }

  /**
   * Get flagged categories based on threshold
   */
  private getFlaggedCategories(scores: CategoryScores): string[] {
    const flagged: string[] = [];
    
    Object.entries(scores).forEach(([category, score]) => {
      if (this.config.categories[category as keyof typeof this.config.categories] && 
          score >= this.config.threshold) {
        flagged.push(category);
      }
    });

    return flagged;
  }

  /**
   * Get recommendation based on scores
   */
  private getRecommendation(maxScore: number, flaggedCategories: string[]): FilterRecommendation {
    if (flaggedCategories.length === 0) {
      return 'approve';
    }

    if (this.config.autoBlock && maxScore >= this.config.threshold + 0.2) {
      return 'block';
    }

    return maxScore >= this.config.threshold ? 'review' : 'approve';
  }

  /**
   * Apply threshold to response
   */
  private applyThreshold(response: ContentFilterResponse): ContentFilterResponse {
    if (response.recommendation === 'block' && this.config.autoBlock) {
      return response;
    }

    // Override recommendation based on config
    const maxScore = Math.max(...Object.values(response.scores));
    if (maxScore >= this.config.threshold) {
      return {
        ...response,
        recommendation: this.config.autoBlock ? 'block' : 'review',
      };
    }

    return response;
  }

  /**
   * Create safe response (filter disabled)
   */
  private createSafeResponse(): ContentFilterResponse {
    return {
      safe: true,
      confidence: 1.0,
      scores: { hate: 0, violence: 0, sexual: 0, selfHarm: 0 },
      flaggedCategories: [],
      recommendation: 'approve',
    };
  }

  /**
   * Create blocked response
   */
  private createBlockedResponse(reason: string): ContentFilterResponse {
    return {
      safe: false,
      confidence: 1.0,
      scores: { hate: 1, violence: 1, sexual: 1, selfHarm: 1 },
      flaggedCategories: ['hate', 'violence', 'sexual', 'selfHarm'],
      recommendation: 'block',
      details: reason,
    };
  }

  /**
   * Batch filter multiple content items
   */
  async filterBatch(requests: ContentFilterRequest[]): Promise<ContentFilterResponse[]> {
    return Promise.all(requests.map(request => this.filterContent(request)));
  }

  /**
   * Get filter configuration
   */
  getConfig(): ContentFilterConfig {
    return { ...this.config };
  }

  /**
   * Update filter configuration
   */
  updateConfig(config: Partial<ContentFilterConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

export function createContentFilter(
  config: ContentFilterConfig,
  azureConfig?: AzureOpenAIConfig,
  safetyConfig?: ContentSafetyConfig
): ContentFilter {
  return new ContentFilter(config, azureConfig, safetyConfig);
}
