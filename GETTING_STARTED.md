# Getting Started Guide

Welcome to the BlogEngine for Azure Static Web Apps! This guide will help you get started quickly.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 20 LTS or later ([Download](https://nodejs.org/))
- **Git** ([Download](https://git-scm.com/))
- **Code Editor** (VS Code recommended)
- **Azure CLI** (optional, for deployment) ([Install](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli))

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd BlogEngine
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required dependencies including:
- Astro 4.0 (Static site generator)
- TypeScript 5.3 (Type safety)
- Azure Functions SDK (Serverless APIs)
- Vitest (Testing framework)
- And many more...

### 3. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your configuration:

```env
# Azure Content Safety API (Required for content moderation)
AZURE_CONTENT_SAFETY_ENDPOINT=https://your-resource.cognitiveservices.azure.com/
AZURE_CONTENT_SAFETY_KEY=your-api-key-here

# Content Filter Settings
AI_FILTER_MODE=hybrid          # Options: online, offline, hybrid
AI_FILTER_THRESHOLD=0.7        # 0.0 to 1.0 (higher = stricter)
AI_FILTER_AUTO_BLOCK=true      # Auto-block violating content

# Blog Configuration
BLOG_TITLE=My Awesome Blog
BLOG_DESCRIPTION=A modern blog powered by Azure
BLOG_URL=http://localhost:4321
BLOG_AUTHOR=Your Name
```

**Note**: Content moderation will work in offline mode if Azure credentials are not provided.

### 4. Verify Installation

Run the following commands to verify everything is set up correctly:

```bash
# Type check
npm run type-check

# Run tests
npm test

# Build the project
npm run build
```

If all commands complete successfully, you're ready to start!

## Development

### Start Development Server

```bash
npm run dev
```

This will start the Astro development server at `http://localhost:4321`

You should see output like:
```
🚀 astro dev
  ┌──────────────────────────────────────────────────────┐
  │ Local: http://localhost:4321/                        │
  │ Network: use --host to expose                        │
  └──────────────────────────────────────────────────────┘
```

Open your browser and navigate to `http://localhost:4321`

### Project Structure

```
BlogEngine/
├── content/              # Your blog posts and content
│   ├── posts/           # Markdown blog posts
│   └── images/          # Post images
├── src/                 # Source code
│   ├── blog-engine/     # Core blog functionality
│   ├── plugins/         # Plugin system
│   └── themes/          # Theme system
├── api/                 # Azure Functions API endpoints
├── ai/                  # AI content filter
├── tests/               # Unit tests
├── docs/                # Documentation
└── public/              # Static assets
```

### Create Your First Blog Post

1. Navigate to `content/posts/`
2. Create a new file `my-first-post.md`
3. Add the following content:

```markdown
---
title: My First Blog Post
date: 2025-01-15
author: Your Name
excerpt: This is my first post using BlogEngine
tags: [getting-started, blog]
categories: [tutorials]
featured: true
published: true
---

# Welcome!

This is my first blog post using the BlogEngine for Azure Static Web Apps.

## Features I Love

- **Static Generation**: Lightning fast
- **Markdown Support**: Easy to write
- **AI Moderation**: Keep content safe
- **SEO Optimized**: Built-in best practices

## Next Steps

- Customize the theme
- Add more posts
- Deploy to Azure
```

4. Refresh your browser to see the new post

### Run with API Functions

To test the API endpoints locally:

```bash
# Install Azure Static Web Apps CLI globally
npm install -g @azure/static-web-apps-cli

# Build the project first
npm run build

# Start the SWA emulator
swa start dist --api-location api
```

Now you can test the APIs:
- Search: http://localhost:4280/api/search?q=azure
- RSS Feed: http://localhost:4280/api/feed?format=rss
- Moderation: POST to http://localhost:4280/api/moderate

## Writing Content

### Frontmatter Fields

Every blog post requires frontmatter at the top of the Markdown file:

```yaml
---
title: Post Title (required)
date: 2025-01-15 (required, ISO format)
author: Author Name (required)
excerpt: Short description (optional, auto-generated if omitted)
tags: [tag1, tag2] (optional)
categories: [category1] (optional)
featured: true (optional, shows in featured section)
published: true (optional, default: true)
image: /images/post-hero.jpg (optional, hero image)
---
```

### Markdown Syntax

BlogEngine supports standard Markdown plus:

```markdown
# Heading 1
## Heading 2
### Heading 3

**Bold text**
*Italic text*
`inline code`

- Bullet list
- Another item

1. Numbered list
2. Another item

[Link text](https://example.com)

![Image alt text](/images/image.jpg)

\```javascript
// Code blocks with syntax highlighting
console.log('Hello, World!');
\```

> Blockquotes for important notes

---

Horizontal rules
```

### Images

1. Place images in `content/images/` or `public/images/`
2. Reference in Markdown: `![Alt text](/images/my-image.jpg)`
3. Images are automatically optimized during build

## Testing

### Run All Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Generate Coverage Report

```bash
npm run test:coverage
```

Coverage reports will be generated in the `coverage/` directory.

### Run Specific Test File

```bash
npx vitest run tests/unit/markdown-processor.test.ts
```

## Building for Production

### Build the Project

```bash
npm run build
```

This will:
1. Compile TypeScript
2. Process Markdown files
3. Generate static HTML pages
4. Optimize assets
5. Create search index
6. Output to `dist/` directory

### Preview Production Build

```bash
npm run preview
```

This starts a local server with the production build.

## Common Tasks

### Add a New Plugin

1. Create a new file in `src/plugins/examples/`:

```typescript
// src/plugins/examples/my-plugin.ts
import type { Plugin, HookContext } from '../types';

export const myPlugin: Plugin = {
  name: 'my-plugin',
  version: '1.0.0',
  
  hooks: {
    afterRender: async (context: HookContext) => {
      console.log('Plugin executed!');
      return context.content;
    },
  },
};
```

2. Register in `src/plugins/index.ts`:

```typescript
import { myPlugin } from './examples/my-plugin';

export const plugins = [
  myPlugin,
  // ... other plugins
];
```

### Customize the Theme

1. Navigate to `src/themes/default/`
2. Edit `styles/main.css` for styling
3. Edit `templates/*.astro` for layout changes
4. Modify `theme.json` for configuration

### Add a New API Endpoint

1. Create a new file in `api/`:

```typescript
// api/my-endpoint.ts
import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';

export async function myEndpoint(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  return {
    status: 200,
    jsonBody: {
      message: 'Hello from my endpoint!',
    },
  };
}

app.http('my-endpoint', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: myEndpoint,
});
```

2. Test locally with SWA CLI
3. Deploy to Azure

## Troubleshooting

### Build Errors

**Issue**: TypeScript compilation errors

**Solution**:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Run type check
npm run type-check
```

**Issue**: Missing dependencies

**Solution**:
```bash
npm install
```

### Development Server Issues

**Issue**: Port already in use

**Solution**:
```bash
# Use a different port
npm run dev -- --port 3000
```

**Issue**: Changes not reflecting

**Solution**:
- Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
- Restart development server
- Clear browser cache

### API Function Issues

**Issue**: API endpoints not working locally

**Solution**:
```bash
# Use SWA CLI instead of Astro dev server
npm run build
swa start dist --api-location api
```

**Issue**: Content Safety API errors

**Solution**:
- Verify `AZURE_CONTENT_SAFETY_ENDPOINT` is correct
- Check `AZURE_CONTENT_SAFETY_KEY` is valid
- Set `AI_FILTER_MODE=offline` to test without Azure

### Test Failures

**Issue**: Tests failing

**Solution**:
```bash
# Run tests in verbose mode
npm run test -- --reporter=verbose

# Run a specific test file
npx vitest run tests/unit/specific-test.test.ts
```

## Next Steps

Now that you have BlogEngine running locally, you can:

1. **Write More Content**: Add blog posts in `content/posts/`
2. **Customize Design**: Modify the theme in `src/themes/default/`
3. **Add Features**: Create plugins in `src/plugins/examples/`
4. **Deploy to Azure**: Follow [docs/deployment.md](docs/deployment.md)

## Additional Resources

- [Complete Documentation](README.md)
- [Deployment Guide](docs/deployment.md)
- [Architecture Overview](docs/architecture.md)
- [Contributing Guidelines](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)

## Getting Help

- **Documentation**: Check the [docs/](docs/) directory
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Security**: See [SECURITY.md](SECURITY.md)
- **Community**: [Discussions](https://github.com/your-repo/discussions)

## Quick Reference

### Essential Commands

```bash
npm install              # Install dependencies
npm run dev             # Start development server
npm test                # Run tests
npm run build           # Build for production
npm run preview         # Preview production build
npm run lint            # Run linter
npm run format          # Format code
npm run type-check      # Check TypeScript types
```

### Important Files

- `.env` - Environment configuration
- `astro.config.mjs` - Astro configuration
- `staticwebapp.config.json` - Azure SWA routing
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration

### Important Directories

- `content/posts/` - Your blog posts
- `src/blog-engine/` - Core functionality
- `src/themes/default/` - Theme files
- `api/` - Azure Functions
- `tests/` - Unit tests

---

Happy blogging! 🎉
