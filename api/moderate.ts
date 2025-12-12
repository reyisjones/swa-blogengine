import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { ContentFilter, createContentFilter } from '../ai/filter';
import { SecurityValidator } from '../src/blog-engine/security-validator';
import type { ApiResponse } from './types';

/**
 * Content Moderation API
 * POST /api/moderate
 * Body: { content: string, contentType: 'text' | 'markdown' | 'html' }
 */
export async function moderate(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  context.log('Content moderation API called');

  try {
    // Rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown';
    if (!SecurityValidator.checkRateLimit(`moderate:${clientIp}`, 10, 60000)) {
      return {
        status: 429,
        jsonBody: {
          success: false,
          error: 'Rate limit exceeded',
        } as ApiResponse,
      };
    }

    const body = await request.json() as any;
    const { content, contentType = 'text' } = body;

    if (!content) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          error: 'Content is required',
        } as ApiResponse,
      };
    }

    // Validate content length
    if (!SecurityValidator.validateContentLength(content, 50000)) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          error: 'Content exceeds maximum length',
        } as ApiResponse,
      };
    }

    // Check for XSS and SQL injection attempts
    if (SecurityValidator.detectXSS(content)) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          error: 'Content contains potentially malicious code',
          blocked: true,
        },
      };
    }

    // Initialize content filter
    const filter = createContentFilter({
      enabled: true,
      mode: process.env.AI_FILTER_MODE as any || 'hybrid',
      threshold: parseFloat(process.env.AI_FILTER_THRESHOLD || '0.7'),
      autoBlock: process.env.AI_FILTER_AUTO_BLOCK === 'true',
      categories: {
        hate: true,
        violence: true,
        sexual: true,
        selfHarm: true,
      },
    });

    // Filter content
    const result = await filter.filterContent({
      content,
      contentType,
    });

    return {
      status: 200,
      jsonBody: {
        success: true,
        data: result,
      } as ApiResponse,
    };
  } catch (error) {
    context.error('Content moderation error:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        error: 'Moderation failed',
      } as ApiResponse,
    };
  }
}

app.http('moderate', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'moderate',
  handler: moderate,
});
