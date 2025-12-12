# BlogEngine for Azure Static Web Apps

A complete, secure, modular, and high-performance blog engine plugin for Azure Static Web Apps. Built with Astro, TypeScript, and Azure Functions.

## Features

- **Static Site Generation**: Lightning-fast blog using Astro with zero JavaScript by default
- **AI Content Moderation**: Integrated Azure Content Safety API with offline fallback
- **Plugin Architecture**: Extensible hook-based system for custom functionality
- **Theme System**: Customizable themes with built-in dark mode support
- **Full-Text Search**: Client-side FlexSearch with autocomplete and filtering
- **Feed Generation**: RSS 2.0, Atom 1.0, and JSON Feed 1.1 support
- **Security First**: XSS prevention, CSRF protection, rate limiting, and input validation
- **SEO Optimized**: Metadata, Open Graph, schema.org markup out of the box
- **Performance**: Lighthouse scores 95+, FCP < 1s, optimized for CDN delivery

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Azure Static Web Apps                    │
├─────────────────────────┬───────────────────────────────────┤
│   Static Content (CDN)  │    Azure Functions (API)          │
│                         │                                     │
│  • Astro Pages          │  • /api/search - Search endpoint   │
│  • Blog Posts (MD)      │  • /api/feed - RSS/Atom feeds     │
│  • Themes & Assets      │  • /api/moderate - Content filter │
│  • Client Search Index  │  • /api/admin - Statistics        │
└─────────────────────────┴───────────────────────────────────┘
           │                             │
           │                             │
           v                             v
    ┌─────────────┐              ┌──────────────┐
    │ FlexSearch  │              │ Azure Content│
    │ (Client)    │              │ Safety API   │
    └─────────────┘              └──────────────┘
```

## Quick Start

### Prerequisites

- Node.js 20 LTS or later
- Azure Static Web Apps CLI (optional for local development)
- Azure account (for deployment)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd BlogEngine

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration
```

### Development

```bash
# Start development server
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Build for production
npm run build

# Preview production build
npm run preview
```

### Local Development with Azure Functions

```bash
# Install Azure Static Web Apps CLI
npm install -g @azure/static-web-apps-cli

# Start the SWA emulator
swa start dist --api-location api
```

## Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Azure Content Safety API
AZURE_CONTENT_SAFETY_ENDPOINT=https://your-resource.cognitiveservices.azure.com/
AZURE_CONTENT_SAFETY_KEY=your-api-key

# Content Filter Settings
AI_FILTER_MODE=hybrid          # online | offline | hybrid
AI_FILTER_THRESHOLD=0.7        # 0.0 - 1.0
AI_FILTER_AUTO_BLOCK=true      # Auto-block content above threshold

# Blog Configuration
BLOG_TITLE=My Blog
BLOG_DESCRIPTION=A modern blog built with Azure Static Web Apps
BLOG_URL=https://yourblog.azurestaticapps.net
BLOG_AUTHOR=Your Name
```

### Theme Configuration

Themes are configured via `src/themes/<theme-name>/theme.json`:

```json
{
  "name": "default",
  "version": "1.0.0",
  "description": "Default theme",
  "author": "Your Name",
  "templates": {
    "layout": "templates/layout.astro",
    "post": "templates/post.astro",
    "list": "templates/list.astro"
  },
  "styles": {
    "main": "styles/main.css"
  },
  "scripts": {
    "main": "scripts/main.js"
  }
}
```

## Writing Content

### Creating a Blog Post

Create a new Markdown file in `content/posts/`:

```markdown
---
title: Getting Started with Azure Static Web Apps
date: 2025-01-15
author: John Doe
excerpt: Learn how to deploy your first static web app to Azure
tags: [azure, tutorial, swa]
categories: [tutorials]
featured: true
published: true
image: /images/azure-swa-hero.jpg
---

# Your Content Here

Write your blog post content using Markdown...
```

### Frontmatter Fields

- **title** (required): Post title
- **date** (required): Publication date (ISO format)
- **author** (required): Author name
- **excerpt**: Short description (auto-generated if not provided)
- **tags**: Array of tags
- **categories**: Array of categories
- **featured**: Boolean to mark as featured
- **published**: Boolean to control visibility (default: true)
- **image**: Hero image URL

## Plugin System

### Creating a Plugin

Plugins use a hook-based architecture. Create a new plugin in `src/plugins/examples/`:

```typescript
import type { Plugin, HookContext } from '../types';

export const myPlugin: Plugin = {
  name: 'my-custom-plugin',
  version: '1.0.0',
  
  hooks: {
    beforeBuild: async (context: HookContext) => {
      console.log('Running before build...');
    },
    
    afterRender: async (context: HookContext) => {
      // Modify rendered content
      return context.content + '<!-- Custom footer -->';
    },
    
    onPostCreate: async (context: HookContext) => {
      // React to new post creation
      console.log('New post created:', context.post?.title);
    },
  },
};
```

### Available Hooks

- **beforeBuild**: Runs before site build
- **afterBuild**: Runs after site build
- **beforeRender**: Runs before rendering content
- **afterRender**: Runs after rendering content (can modify output)
- **onPostCreate**: Triggered when a new post is created
- **onPostUpdate**: Triggered when a post is updated

### Registering Plugins

Edit `src/plugins/index.ts`:

```typescript
import { myPlugin } from './examples/my-custom-plugin';

export const plugins = [
  myPlugin,
  // ... other plugins
];
```

## API Endpoints

### Search API

```
GET /api/search?q=query&limit=10&offset=0
```

**Response:**

```json
{
  "results": [
    {
      "slug": "post-slug",
      "title": "Post Title",
      "excerpt": "Post excerpt...",
      "author": "Author Name",
      "date": "2025-01-15",
      "tags": ["tag1", "tag2"],
      "categories": ["category1"],
      "url": "/blog/post-slug"
    }
  ],
  "total": 42,
  "limit": 10,
  "offset": 0
}
```

### Feed API

```
GET /api/feed?format=rss|atom|json
```

Returns RSS 2.0, Atom 1.0, or JSON Feed 1.1.

### Content Moderation API

```
POST /api/moderate
Content-Type: application/json

{
  "content": "Text to moderate",
  "contentType": "text"
}
```

**Response:**

```json
{
  "allowed": false,
  "blocked": true,
  "categories": {
    "hate": { "detected": true, "confidence": 0.85 },
    "violence": { "detected": false, "confidence": 0.12 }
  },
  "message": "Content blocked due to policy violations"
}
```

### Admin Statistics API

```
GET /api/admin/stats
Authorization: Required (admin role)
```

**Response:**

```json
{
  "totalPosts": 42,
  "publishedPosts": 40,
  "draftPosts": 2,
  "totalViews": 12345,
  "uniqueVisitors": 5678,
  "averageReadTime": 5,
  "topPosts": [...],
  "topCategories": [...],
  "topTags": [...]
}
```

## Security

### Built-in Security Features

- **XSS Prevention**: HTML sanitization via `sanitize-html`
- **CSRF Protection**: Token validation for state-changing operations
- **Rate Limiting**: Per-endpoint rate limits to prevent abuse
- **Input Validation**: Zod schemas for all user inputs
- **SQL Injection Prevention**: Pattern detection and blocking
- **Content Security Policy**: Strict CSP headers
- **Authentication**: Azure SWA built-in authentication integration

### Security Best Practices

1. Always validate user inputs
2. Use rate limiting for public endpoints
3. Enable HTTPS-only in production
4. Regularly update dependencies
5. Monitor Azure Content Safety API for content violations
6. Review and rotate API keys periodically

## Deployment

### Deploy to Azure Static Web Apps

1. **Create Azure Resources**:

```bash
# Login to Azure
az login

# Create resource group
az group create --name BlogEngineRG --location eastus

# Create static web app
az staticwebapp create \
  --name my-blog \
  --resource-group BlogEngineRG \
  --source https://github.com/username/repo \
  --location eastus \
  --branch main \
  --app-location "/" \
  --api-location "api" \
  --output-location "dist"
```

2. **Configure GitHub Secrets**:

Add these secrets to your GitHub repository:

- `AZURE_STATIC_WEB_APPS_API_TOKEN`: From Azure portal
- `AZURE_CONTENT_SAFETY_ENDPOINT`: Your Content Safety endpoint
- `AZURE_CONTENT_SAFETY_KEY`: Your Content Safety API key

3. **Push to GitHub**:

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

GitHub Actions will automatically build and deploy your blog.

### Manual Deployment

```bash
# Build the project
npm run build

# Deploy using SWA CLI
swa deploy ./dist \
  --api-location ./api \
  --deployment-token $AZURE_STATIC_WEB_APPS_API_TOKEN
```

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Test Structure

Tests are organized by module in `tests/unit/`:

- `markdown-processor.test.ts` - Markdown processing and sanitization
- `content-loader.test.ts` - Content loading and caching
- `search-engine.test.ts` - Search functionality
- `feed-generator.test.ts` - RSS/Atom feed generation
- `plugin-manager.test.ts` - Plugin system
- `content-filter.test.ts` - AI content moderation
- `security-validator.test.ts` - Security validation

## Performance Optimization

### Static Generation

- All blog posts are pre-rendered at build time
- Zero JavaScript by default (Astro Islands for interactive components)
- Optimal asset loading with lazy loading and preloading

### CDN Optimization

- Static assets served from Azure CDN
- Aggressive caching for static content
- Cache invalidation on content updates

### Search Optimization

- Client-side search index (no API calls)
- Forward tokenization for fast lookups
- Indexed on build, loaded on demand

### Image Optimization

```astro
---
import { Image } from '@astrojs/image';
---

<Image src="/images/hero.jpg" alt="Hero" width={1200} height={630} />
```

## Monitoring

### Application Insights Integration

Add Application Insights to track:

- Page views and user behavior
- API endpoint performance
- Error rates and exceptions
- Custom events and metrics

```typescript
// In your Astro pages
import { trackEvent } from '@microsoft/applicationinsights-web';

trackEvent({ name: 'PostViewed', properties: { slug: post.slug } });
```

## Troubleshooting

### Common Issues

**Build Errors**:
- Ensure Node.js 20+ is installed
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run type-check`

**API Errors**:
- Verify environment variables in Azure portal
- Check API function logs in Azure portal
- Ensure proper authentication configuration

**Content Moderation Not Working**:
- Verify Azure Content Safety endpoint and key
- Check network connectivity to Azure services
- Review API quota limits

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on:

- Code style and conventions
- Pull request process
- Development workflow
- Testing requirements

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Support

- **Documentation**: [docs/architecture.md](docs/architecture.md)
- **Issues**: GitHub Issues
- **Security**: See [SECURITY.md](SECURITY.md)

## Roadmap

- [ ] Comments system integration
- [ ] Newsletter subscription
- [ ] Social media sharing
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Image optimization pipeline
- [ ] AMP support
- [ ] PWA features

## Credits

Built with:

- [Astro](https://astro.build/) - Static site generator
- [Azure Static Web Apps](https://azure.microsoft.com/en-us/services/app-service/static/) - Hosting platform
- [Azure Content Safety](https://azure.microsoft.com/en-us/products/cognitive-services/ai-content-safety/) - Content moderation
- [FlexSearch](https://github.com/nextapps-de/flexsearch) - Client-side search
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Vitest](https://vitest.dev/) - Testing framework

---

Made with ❤️ for the Azure community
