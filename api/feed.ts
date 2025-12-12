import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import type { FeedRequest, ApiResponse } from './types';

/**
 * RSS/Atom Feed Generator
 * GET /api/feed?format=rss&limit=20
 */
export async function feed(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  context.log('Feed API called');

  try {
    const format = (request.query.get('format') || 'rss') as 'rss' | 'atom';
    const limit = parseInt(request.query.get('limit') || '20');

    if (!['rss', 'atom'].includes(format)) {
      return {
        status: 400,
        jsonBody: {
          success: false,
          error: 'Format must be "rss" or "atom"',
        } as ApiResponse,
      };
    }

    // TODO: Generate actual RSS/Atom feed
    const feedXml = format === 'rss' ? generateRSS(limit) : generateAtom(limit);

    return {
      status: 200,
      headers: {
        'Content-Type': format === 'rss' ? 'application/rss+xml' : 'application/atom+xml',
      },
      body: feedXml,
    };
  } catch (error) {
    context.error('Feed generation error:', error);
    return {
      status: 500,
      jsonBody: {
        success: false,
        error: 'Failed to generate feed',
      } as ApiResponse,
    };
  }
}

function generateRSS(limit: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Azure SWA Blog Engine</title>
    <link>https://your-blog.azurestaticapps.net</link>
    <description>A high-performance blog powered by Azure</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="https://your-blog.azurestaticapps.net/api/feed?format=rss" rel="self" type="application/rss+xml"/>
    <!-- Posts would be added here -->
  </channel>
</rss>`;
}

function generateAtom(limit: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Azure SWA Blog Engine</title>
  <link href="https://your-blog.azurestaticapps.net"/>
  <link href="https://your-blog.azurestaticapps.net/api/feed?format=atom" rel="self"/>
  <updated>${new Date().toISOString()}</updated>
  <id>https://your-blog.azurestaticapps.net</id>
  <!-- Entries would be added here -->
</feed>`;
}

app.http('feed', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'feed',
  handler: feed,
});
