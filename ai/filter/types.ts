// AI Content Filter Types

export interface ContentFilterConfig {
  enabled: boolean;
  mode: 'online' | 'offline' | 'hybrid';
  threshold: number;
  autoBlock: boolean;
  categories: {
    hate: boolean;
    violence: boolean;
    sexual: boolean;
    selfHarm: boolean;
  };
}

export interface ContentFilterRequest {
  content: string;
  contentType: 'text' | 'markdown' | 'html';
  metadata?: Record<string, unknown>;
}

export interface ContentFilterResponse {
  safe: boolean;
  confidence: number;
  scores: CategoryScores;
  flaggedCategories: string[];
  recommendation: FilterRecommendation;
  details?: string;
}

export interface CategoryScores {
  hate: number;
  violence: number;
  sexual: number;
  selfHarm: number;
}

export type FilterRecommendation = 'approve' | 'review' | 'block';

export interface AzureOpenAIConfig {
  endpoint: string;
  apiKey: string;
  deployment: string;
}

export interface ContentSafetyConfig {
  endpoint: string;
  apiKey: string;
}

export interface ONNXModelConfig {
  modelPath: string;
  threshold: number;
}
