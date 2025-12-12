import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { SecurityValidator } from '../src/blog-engine/security-validator';
import type { SearchResponse, ApiResponse } from './types';

/**
 * Search API endpoint
 * GET /api/search?q=query&limit=10
 */
export async function search(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  context.log('Search API called');

  try {
    // Rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown';
    if (!SecurityValidator.checkRateLimit(`search:${clientIp}`, 30, 60000)) {
      return {
        status: 429,
        jsonBody: {
          success: false,
          error: 'Rate limit exceeded',
        } as ApiResponse,
      };
    }

    const query = request.query.get('q');
    const limit = parseInt(request.query.get('limit') || '10');
    const offset = parseInt(request.query.get('offset') || '0');

    if (!query) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          error: 'Query parameter "q" is required',
        } as ApiResponse,
      };
    }

    // Sanitize and validate search query
    const sanitizedQuery = SecurityValidator.sanitizeString(query, 200);
    
    // Check for malicious patterns
    if (SecurityValidator.detectXSS(sanitizedQuery) || SecurityValidator.detectSQLInjection(sanitizedQuery)) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          error: 'Invalid search query',
        } as ApiResponse,
      };
    }

    // Validate limit and offset
    const validatedLimit = Math.min(Math.max(1, limit), 50);
    const validatedOffset = Math.max(0, offset);

    // TODO: Implement actual search logic with FlexSearch
    const mockResults: SearchResponse = {
      results: [
        {
          slug: 'getting-started-azure-swa',
          title: 'Getting Started with Azure Static Web Apps',
          excerpt: 'Learn how to deploy your first static web app...',
          author: 'Azure Team',
          date: '2025-01-15',
          tags: ['azure', 'tutorial'],
          categories: ['tutorials'],
          url: '/blog/getting-started-azure-swa',
          score: 0.95,
        },
      ],
      total: 1,
      limit,
      offset,
    };

    return {
      status: 200,
      jsonBody: {
        success: true,
        data: mockResults,
      } as ApiResponse<SearchResponse>,
    };
  } catch (error) {
    context.error('Search error:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        error: 'Internal server error',
      } as ApiResponse,
    };
  }
}

app.http('search', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'search',
  handler: search,
});
