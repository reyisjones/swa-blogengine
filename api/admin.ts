import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { SecurityValidator } from '../src/blog-engine/security-validator';
import type { ApiResponse, AdminStatsResponse } from './types';

/**
 * Admin API - Get blog statistics
 * GET /api/admin/stats
 * Requires admin role
 */
export async function adminStats(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  context.log('Admin stats API called');

  try {
    // Rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown';
    if (!SecurityValidator.checkRateLimit(`admin:${clientIp}`, 10, 60000)) {
      return {
        status: 429,
        jsonBody: {
          success: false,
          error: 'Rate limit exceeded',
        } as ApiResponse,
      };
    }

    // Check authentication (SWA automatically adds claims to headers)
    const clientPrincipal = request.headers.get('x-ms-client-principal');
    
    if (!clientPrincipal) {
      return {
        status: 401,
        jsonBody: {
          success: false,
          error: 'Unauthorized',
        } as ApiResponse,
      };
    }

    // Parse and verify admin role
    const principal = JSON.parse(Buffer.from(clientPrincipal, 'base64').toString('utf-8'));
    const roles = principal.userRoles || [];

    if (!roles.includes('admin')) {
      return {
        status: 403,
        jsonBody: {
          success: false,
          error: 'Forbidden - Admin access required',
        } as ApiResponse,
      };
    }

    // TODO: Fetch actual statistics
    const stats: AdminStatsResponse = {
      totalPosts: 2,
      publishedPosts: 2,
      draftPosts: 0,
      totalViews: 1234,
      uniqueVisitors: 567,
      averageReadTime: 5,
      topPosts: [
        {
          slug: 'getting-started-azure-swa',
          title: 'Getting Started with Azure Static Web Apps',
          views: 789,
        },
        {
          slug: 'high-performance-blogs',
          title: 'Building High-Performance Blogs',
          views: 445,
        },
      ],
    };

    return {
      status: 200,
      jsonBody: {
        success: true,
        data: stats,
      } as ApiResponse<AdminStatsResponse>,
    };
  } catch (error) {
    context.error('Admin stats error:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        error: 'Internal server error',
      } as ApiResponse,
    };
  }
}

app.http('adminStats', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'admin/stats',
  handler: adminStats,
});
