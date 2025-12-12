# Git Commit Messages

This file contains the recommended Git commit messages for each major task completed in the BlogEngine project. Use these as a guide when committing your changes.

## Task 1: Technology Selection and Architecture Design

```bash
git add docs/architecture.md
git commit -m "feat: add architecture documentation and technology selection

- Documented technology stack selection (Astro, TypeScript, Azure Functions)
- Created comprehensive architecture diagrams with Mermaid
- Defined system components and data flow
- Established performance targets (Lighthouse 95+, FCP <1s)
- Documented deployment strategy and cost optimization
- Added technology comparison table
- Defined security architecture"
```

## Task 2: Project Setup and Structure

```bash
git add package.json tsconfig.json astro.config.mjs vitest.config.ts staticwebapp.config.json .eslintrc.json .prettierrc.json .gitignore .env.example .vscode/
git commit -m "chore: initialize project structure and configuration

- Setup package.json with all dependencies (Astro 4.0, TypeScript 5.3)
- Configure TypeScript with strict mode
- Setup Vitest for unit testing with coverage
- Configure ESLint and Prettier for code quality
- Add Astro configuration for static site generation
- Setup Azure Static Web Apps configuration with routing
- Configure VS Code settings for development
- Add environment variable template"
```

## Task 3: Open Source Files

```bash
git add LICENSE CONTRIBUTING.md CODE_OF_CONDUCT.md SECURITY.md
git commit -m "docs: add open source documentation and governance

- Add MIT License
- Create contribution guidelines with PR process
- Add Contributor Covenant Code of Conduct
- Document security policy and vulnerability reporting
- Define coding standards and conventions"
```

## Task 4: Core Blog Engine Implementation

```bash
git add src/blog-engine/ content/posts/
git commit -m "feat: implement core blog engine with markdown processing

- Create MarkdownProcessor with YAML frontmatter parsing
- Implement HTML sanitization for XSS prevention
- Add reading time calculation and excerpt generation
- Build ContentLoader with filesystem-based loading
- Implement post caching for performance
- Create BlogEngine facade with query methods
- Add Zod schemas for metadata validation
- Include sample blog posts
- Support categories, tags, and featured posts"
```

## Task 5: Theme System and Default Theme

```bash
git add src/themes/
git commit -m "feat: implement theme system with default responsive theme

- Create ThemeManager for dynamic theme loading
- Build default theme with Astro templates (layout, post, list)
- Add responsive CSS with mobile-first approach
- Implement dark mode with CSS custom properties
- Create reading progress indicator JavaScript
- Support theme configuration via JSON
- Include semantic HTML and accessibility features
- Add Open Graph and Twitter Card metadata"
```

## Task 6: Plugin Architecture

```bash
git add src/plugins/
git commit -m "feat: add extensible plugin architecture with hooks

- Implement PluginManager with hook-based system
- Support parallel and sequential hook execution
- Add lifecycle hooks (beforeBuild, afterBuild, beforeRender, afterRender)
- Create event hooks (onPostCreate, onPostUpdate)
- Build example plugins (SEO, analytics, syntax highlighter)
- Enable content transformation via afterRender hook
- Support plugin configuration and versioning"
```

## Task 7: AI Content Filter Module

```bash
git add ai/filter/
git commit -m "feat: integrate AI-powered content moderation

- Implement ContentFilter with three modes (online, offline, hybrid)
- Integrate Azure Content Safety API for online moderation
- Add keyword-based offline fallback for reliability
- Support category detection (hate, violence, sexual, self-harm)
- Implement confidence scoring and thresholds
- Add auto-blocking capability for policy violations
- Create fail-safe design to prevent inappropriate content
- Include comprehensive error handling"
```

## Task 8: API Endpoints

```bash
git add api/
git commit -m "feat: create Azure Functions API endpoints

- Build search API with query and pagination support
- Add feed generation API (RSS, Atom, JSON Feed)
- Create admin statistics endpoint with role-based auth
- Implement content moderation API
- Add authentication checks using SWA headers
- Support multiple feed formats
- Include proper error handling and responses"
```

## Task 9: Search Functionality

```bash
git add src/blog-engine/search-engine.ts tests/unit/search-engine.test.ts
git commit -m "feat: implement client-side search with FlexSearch

- Integrate FlexSearch for full-text search
- Add forward tokenization for fast lookups
- Support category and tag filtering
- Implement autocomplete suggestions
- Add export/import for search index caching
- Create pagination for search results
- Include HTML stripping for clean indexing
- Add comprehensive unit tests"
```

## Task 10: Feed Generation

```bash
git add src/blog-engine/feed-generator.ts tests/unit/feed-generator.test.ts
git commit -m "feat: add RSS/Atom/JSON feed generation

- Implement RSS 2.0 feed generation
- Add Atom 1.0 feed support
- Support JSON Feed 1.1 format
- Include proper XML escaping for security
- Add metadata and enclosures
- Support custom item limits
- Ensure standards compliance
- Include comprehensive unit tests"
```

## Task 11: Security Measures

```bash
git add src/blog-engine/security-validator.ts tests/unit/security-validator.test.ts api/*.ts
git commit -m "feat: implement comprehensive security validation

- Create SecurityValidator utility class
- Add URL, email, and slug validation
- Implement XSS pattern detection
- Add SQL injection pattern detection
- Build rate limiting with in-memory storage
- Implement CSRF token validation with timing-safe comparison
- Add password strength validation with scoring
- Create secure random token generation
- Add file upload validation
- Integrate security checks into all API endpoints
- Include comprehensive unit tests"
```

## Task 12: Unit Tests

```bash
git add tests/unit/
git commit -m "test: add comprehensive unit test coverage

- Create tests for MarkdownProcessor (parsing, sanitization, excerpts)
- Add ContentLoader tests (loading, caching, filtering)
- Test SearchEngine (indexing, searching, autocomplete)
- Add FeedGenerator tests (RSS, Atom, JSON formats)
- Test PluginManager (registration, hooks, execution)
- Add ContentFilter tests (online, offline, hybrid modes)
- Test SecurityValidator (validation, detection, rate limiting)
- Add ThemeManager tests (loading, configuration)
- Configure Vitest with coverage reporting
- Mock external dependencies (filesystem, APIs)"
```

## Task 13: Documentation

```bash
git add README.md GETTING_STARTED.md docs/deployment.md PROJECT_SUMMARY.md
git commit -m "docs: create comprehensive documentation

- Add detailed README with features and architecture
- Create getting started guide for new users
- Write step-by-step deployment guide for Azure
- Document API endpoints with examples
- Add plugin development guide
- Create theme customization documentation
- Include troubleshooting section
- Add performance optimization tips
- Document security best practices
- Create project summary with statistics"
```

## Task 14: CI/CD Pipeline

```bash
git add .github/workflows/azure-static-web-apps.yml lighthouserc.json
git commit -m "ci: setup GitHub Actions CI/CD pipeline

- Configure automated testing workflow
- Add build and deploy to Azure Static Web Apps
- Implement security scanning (npm audit, Snyk)
- Add Lighthouse CI for performance monitoring
- Setup coverage reporting with Codecov
- Configure environment variable handling
- Add pull request preview environments
- Setup automatic cleanup on PR close
- Configure Lighthouse performance targets
- Add branch-specific deployment strategies"
```

## Complete Project Commit

If you want to commit everything at once:

```bash
git add .
git commit -m "feat: complete BlogEngine for Azure Static Web Apps

This commit includes the complete implementation of a high-performance,
secure, and modular blog engine for Azure Static Web Apps.

Major Features:
- Static site generation with Astro 4.0
- TypeScript 5.3 with strict mode
- AI-powered content moderation with Azure Content Safety
- Extensible plugin architecture
- Customizable theme system
- Client-side search with FlexSearch
- RSS/Atom/JSON feed generation
- Comprehensive security measures
- Azure Functions API endpoints
- Full unit test coverage
- Complete documentation
- GitHub Actions CI/CD pipeline

Technical Details:
- 60+ source files across core, plugins, themes, and API
- 8 comprehensive unit test suites
- Security: XSS prevention, CSRF protection, rate limiting
- Performance: Lighthouse 95+ target, FCP <1s
- Documentation: README, deployment guide, architecture docs

All 14 project tasks completed successfully."
```

## Release Tagging

After completing the project, tag the release:

```bash
# Create an annotated tag
git tag -a v1.0.0 -m "Release version 1.0.0

Initial release of BlogEngine for Azure Static Web Apps

Features:
- Complete blog engine with Astro
- AI content moderation
- Plugin system
- Theme support
- Full-text search
- RSS/Atom feeds
- Security hardening
- CI/CD pipeline
- Comprehensive tests

See PROJECT_SUMMARY.md for details."

# Push the tag
git push origin v1.0.0
```

## Branch Strategy

Recommended branch workflow:

```bash
# Create feature branches for development
git checkout -b feature/add-comments-system
git commit -m "feat: add comments integration"
git push origin feature/add-comments-system

# Create hotfix branches for urgent fixes
git checkout -b hotfix/security-patch
git commit -m "fix: patch XSS vulnerability"
git push origin hotfix/security-patch

# Release branches
git checkout -b release/v1.1.0
git commit -m "chore: prepare v1.1.0 release"
git push origin release/v1.1.0
```

## Conventional Commits

This project follows [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Test additions or updates
- `chore:` - Build process or auxiliary tool changes
- `perf:` - Performance improvements
- `ci:` - CI/CD configuration changes
- `build:` - Build system changes

### Examples:

```bash
git commit -m "feat(api): add caching to search endpoint"
git commit -m "fix(security): prevent SQL injection in query"
git commit -m "docs: update installation instructions"
git commit -m "test: add edge cases for markdown processor"
git commit -m "perf: optimize image loading"
git commit -m "chore(deps): update dependencies"
```

## Semantic Versioning

The project uses [Semantic Versioning](https://semver.org/):

- **MAJOR** (1.x.x): Breaking changes
- **MINOR** (x.1.x): New features, backwards compatible
- **PATCH** (x.x.1): Bug fixes, backwards compatible

Update `package.json` version accordingly:

```json
{
  "version": "1.0.0"
}
```

---

**Note**: Remember to commit often with meaningful messages. This helps with:
- Code review
- Debugging
- Project history
- Collaboration
- Release notes generation
