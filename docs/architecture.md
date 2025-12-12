# 🏗️ Blog Engine Architecture

## System Overview

```mermaid
graph TB
    subgraph "Static Frontend"
        A[Astro Static Site] --> B[Blog Posts HTML]
        A --> C[Theme System]
        A --> D[Search UI]
    end
    
    subgraph "Content Pipeline"
        E[Markdown Files] --> F[Frontmatter Parser]
        F --> G[Content Processor]
        G --> H[AI Content Filter]
        H --> I[Static Generator]
    end
    
    subgraph "Azure Static Web Apps"
        I --> J[CDN Distribution]
        K[Azure Functions API] --> L[Search API]
        K --> M[Feed Generator]
        K --> N[Admin API]
    end
    
    subgraph "AI & Security"
        H --> O[Azure OpenAI]
        H --> P[ONNX Local Model]
        N --> Q[Azure Key Vault]
        G --> R[Content Sanitizer]
    end
    
    subgraph "Storage"
        S[Git Repository] --> E
        T[Azure Blob Storage] --> U[Media Assets]
        V[Table Storage] --> W[Metadata Cache]
    end
```

## Component Architecture

```mermaid
graph LR
    subgraph "Core Engine"
        A[BlogEngine] --> B[ContentLoader]
        A --> C[MarkdownProcessor]
        A --> D[MetadataExtractor]
        A --> E[StaticGenerator]
    end
    
    subgraph "Plugin System"
        F[PluginManager] --> G[Plugin Registry]
        F --> H[Hook System]
        F --> I[Plugin Loader]
    end
    
    subgraph "Theme System"
        J[ThemeManager] --> K[Template Engine]
        J --> L[Asset Pipeline]
        J --> M[Theme Loader]
    end
    
    A --> F
    A --> J
```

## Data Flow

```mermaid
sequenceDiagram
    participant Author
    participant Git
    participant CI/CD
    participant AI Filter
    participant Generator
    participant CDN
    participant User
    
    Author->>Git: Push markdown post
    Git->>CI/CD: Trigger workflow
    CI/CD->>AI Filter: Scan content
    AI Filter->>AI Filter: Check for explicit content
    alt Content Safe
        AI Filter->>Generator: Approve
        Generator->>Generator: Build static pages
        Generator->>CDN: Deploy to SWA
        CDN->>User: Serve content
    else Content Flagged
        AI Filter->>Author: Block & notify
    end
```

## Technology Stack

### Frontend Layer
- **Framework**: Astro 4.x
- **Language**: TypeScript 5.x
- **Styling**: CSS Modules + Tailwind CSS
- **Search**: FlexSearch 0.7.x

### Backend Layer
- **Runtime**: Node.js 20 LTS
- **Functions**: Azure Functions v4
- **Language**: TypeScript 5.x

### Content Processing
- **Parser**: gray-matter 4.x
- **Markdown**: marked 11.x
- **Sanitizer**: sanitize-html 2.x
- **Schema**: Zod 3.x

### AI & Security
- **AI Provider**: Azure OpenAI (GPT-4)
- **Local Model**: ONNX Runtime
- **Secrets**: Azure Key Vault
- **Auth**: SWA Built-in Authentication

### Storage
- **Content**: Git repository
- **Media**: Azure Blob Storage
- **Cache**: Azure Table Storage

## Performance Targets

- **Lighthouse Score**: 95+ all categories
- **First Contentful Paint**: < 1.0s
- **Time to Interactive**: < 2.5s
- **Total Blocking Time**: < 200ms
- **Cumulative Layout Shift**: < 0.1
- **Cold Start (API)**: < 500ms

## Security Architecture

### Authentication Flow
```mermaid
sequenceDiagram
    participant User
    participant SWA
    participant API
    participant KeyVault
    
    User->>SWA: Request with auth
    SWA->>SWA: Validate session
    SWA->>API: Forward with claims
    API->>API: Check role
    API->>KeyVault: Get secrets (if admin)
    API->>User: Return response
```

### Content Security
- Input sanitization on all user content
- XSS prevention via sanitize-html
- CSP headers enforced
- HTTPS-only
- Rate limiting on APIs
- SQL injection prevention (parameterized queries)

## Scalability

### Static Assets
- Served via Azure CDN (global)
- Automatic caching
- No server-side rendering needed
- Scale to millions of requests

### API Functions
- Auto-scale based on demand
- Pay-per-execution model
- Max instances: 200 (configurable)
- Concurrent requests: 10/instance

### Storage
- Blob Storage: 5 PB max
- Table Storage: 200 TB per account
- Git LFS for large media files

## Cost Optimization

### Free Tier Usage
- SWA: 100 GB bandwidth/month free
- Azure Functions: 1M requests/month free
- Blob Storage: First 5 GB free
- Table Storage: First 1 GB free

### Estimated Monthly Costs (Small Blog)
- SWA Hosting: $0 (free tier)
- Functions: $0-5 (< 1M requests)
- Storage: $1-3 (< 10 GB)
- AI Filter: $5-20 (per usage)
- **Total**: ~$10-30/month

## Technology Comparison

| Technology | Performance | DX | Azure Integration | Ecosystem | Cost |
|-----------|-------------|----|--------------------|-----------|------|
| Astro | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Free |
| Next.js | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Free |
| TypeScript | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Free |
| Rust | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | Free |
| Go | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | Free |

### Why Astro + TypeScript?

**Pros:**
- Fastest static generation in the market
- Zero JS by default (ship only what's needed)
- Excellent TypeScript support
- Native Azure Functions integration
- Large plugin ecosystem
- Great developer experience
- Strong community adoption
- Perfect Lighthouse scores

**Cons:**
- Newer framework (less mature than Next.js)
- Smaller ecosystem than React/Next
- Learning curve for developers used to SPA frameworks

## Extensibility

### Plugin Architecture
- Hook-based system
- NPM package distribution
- TypeScript interfaces
- Auto-discovery
- Dependency injection

### Theme System
- Component-based templates
- CSS isolation
- Asset bundling
- Hot reload support
- Theme marketplace ready

## Deployment Strategy

### CI/CD Pipeline
1. **Commit** → GitHub push
2. **Test** → Run unit + integration tests
3. **Scan** → Security scan (CodeQL)
4. **Filter** → AI content check
5. **Build** → Static generation
6. **Deploy** → SWA deployment
7. **Verify** → Smoke tests

### Rollback Strategy
- Git-based versioning
- SWA staging slots
- Instant rollback capability
- Zero-downtime deployments

## Monitoring

- **Application Insights** for telemetry
- **Azure Monitor** for infrastructure
- **Log Analytics** for centralized logging
- **Performance counters** for metrics
- **Custom alerts** for anomalies
