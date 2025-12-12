# Deployment Guide

This guide walks you through deploying the BlogEngine to Azure Static Web Apps.

## Prerequisites

- Azure account with active subscription
- GitHub account
- Azure CLI installed
- Node.js 20 LTS installed

## Step 1: Fork and Clone the Repository

```bash
# Fork the repository on GitHub, then clone your fork
git clone https://github.com/YOUR_USERNAME/BlogEngine.git
cd BlogEngine

# Install dependencies
npm install
```

## Step 2: Create Azure Content Safety Resource

```bash
# Login to Azure
az login

# Create a resource group (if you don't have one)
az group create --name BlogEngineRG --location eastus

# Create Content Safety resource
az cognitiveservices account create \
  --name blog-content-safety \
  --resource-group BlogEngineRG \
  --kind ContentSafety \
  --sku S0 \
  --location eastus \
  --yes

# Get the endpoint and key
CONTENT_SAFETY_ENDPOINT=$(az cognitiveservices account show \
  --name blog-content-safety \
  --resource-group BlogEngineRG \
  --query properties.endpoint \
  --output tsv)

CONTENT_SAFETY_KEY=$(az cognitiveservices account keys list \
  --name blog-content-safety \
  --resource-group BlogEngineRG \
  --query key1 \
  --output tsv)

echo "Endpoint: $CONTENT_SAFETY_ENDPOINT"
echo "Key: $CONTENT_SAFETY_KEY"
```

## Step 3: Create Azure Static Web App

### Option A: Azure Portal

1. Go to [Azure Portal](https://portal.azure.com)
2. Click "Create a resource" → "Static Web App"
3. Fill in the details:
   - **Resource Group**: BlogEngineRG
   - **Name**: my-blog-engine
   - **Plan type**: Free (for development) or Standard (for production)
   - **Region**: East US
   - **Source**: GitHub
   - **Organization**: Your GitHub username
   - **Repository**: BlogEngine
   - **Branch**: main
   - **Build Details**:
     - Build Presets: Custom
     - App location: `/`
     - Api location: `api`
     - Output location: `dist`
4. Click "Review + create" → "Create"

### Option B: Azure CLI

```bash
# Create static web app linked to your GitHub repository
az staticwebapp create \
  --name my-blog-engine \
  --resource-group BlogEngineRG \
  --source https://github.com/YOUR_USERNAME/BlogEngine \
  --location eastus \
  --branch main \
  --app-location "/" \
  --api-location "api" \
  --output-location "dist" \
  --login-with-github

# Get the deployment token
DEPLOYMENT_TOKEN=$(az staticwebapp secrets list \
  --name my-blog-engine \
  --resource-group BlogEngineRG \
  --query properties.apiKey \
  --output tsv)

echo "Deployment Token: $DEPLOYMENT_TOKEN"
```

## Step 4: Configure GitHub Secrets

Add the following secrets to your GitHub repository:

1. Go to your repository on GitHub
2. Click "Settings" → "Secrets and variables" → "Actions"
3. Click "New repository secret" and add:

```
AZURE_STATIC_WEB_APPS_API_TOKEN = [Deployment token from Step 3]
AZURE_CONTENT_SAFETY_ENDPOINT = [Endpoint from Step 2]
AZURE_CONTENT_SAFETY_KEY = [Key from Step 2]
AI_FILTER_MODE = hybrid
AI_FILTER_THRESHOLD = 0.7
AI_FILTER_AUTO_BLOCK = true
```

Optional secrets for enhanced features:

```
SNYK_TOKEN = [Your Snyk token for security scanning]
LHCI_GITHUB_APP_TOKEN = [Lighthouse CI token]
```

## Step 5: Configure Environment Variables in Azure

```bash
# Add application settings to your Static Web App
az staticwebapp appsettings set \
  --name my-blog-engine \
  --resource-group BlogEngineRG \
  --setting-names \
    AZURE_CONTENT_SAFETY_ENDPOINT=$CONTENT_SAFETY_ENDPOINT \
    AZURE_CONTENT_SAFETY_KEY=$CONTENT_SAFETY_KEY \
    AI_FILTER_MODE=hybrid \
    AI_FILTER_THRESHOLD=0.7 \
    AI_FILTER_AUTO_BLOCK=true
```

## Step 6: Deploy

### Automatic Deployment via GitHub Actions

Push your code to GitHub:

```bash
git add .
git commit -m "Initial deployment"
git push origin main
```

GitHub Actions will automatically:
1. Run tests
2. Build the application
3. Deploy to Azure Static Web Apps
4. Run security scans
5. Run Lighthouse CI (on main branch)

### Manual Deployment

```bash
# Build the project
npm run build

# Install SWA CLI
npm install -g @azure/static-web-apps-cli

# Deploy
swa deploy ./dist \
  --api-location ./api \
  --deployment-token $DEPLOYMENT_TOKEN
```

## Step 7: Configure Custom Domain (Optional)

### Add Custom Domain

```bash
# Add custom domain
az staticwebapp hostname set \
  --name my-blog-engine \
  --resource-group BlogEngineRG \
  --hostname blog.yourdomain.com

# Get validation token
az staticwebapp hostname show \
  --name my-blog-engine \
  --resource-group BlogEngineRG \
  --hostname blog.yourdomain.com
```

### Configure DNS

Add the following DNS records to your domain:

```
Type: CNAME
Name: blog
Value: [your-app-name].azurestaticapps.net
```

Or for apex domain:

```
Type: ALIAS or ANAME
Name: @
Value: [your-app-name].azurestaticapps.net
```

## Step 8: Configure Authentication (Optional)

Azure Static Web Apps provides built-in authentication with multiple providers.

### Enable Authentication

Edit `staticwebapp.config.json`:

```json
{
  "auth": {
    "identityProviders": {
      "azureActiveDirectory": {
        "registration": {
          "openIdIssuer": "https://login.microsoftonline.com/YOUR_TENANT_ID",
          "clientIdSettingName": "AAD_CLIENT_ID",
          "clientSecretSettingName": "AAD_CLIENT_SECRET"
        }
      },
      "github": {
        "registration": {
          "clientIdSettingName": "GITHUB_CLIENT_ID",
          "clientSecretSettingName": "GITHUB_CLIENT_SECRET"
        }
      }
    }
  }
}
```

### Add Authentication Settings

```bash
az staticwebapp appsettings set \
  --name my-blog-engine \
  --resource-group BlogEngineRG \
  --setting-names \
    AAD_CLIENT_ID=your-aad-client-id \
    AAD_CLIENT_SECRET=your-aad-client-secret \
    GITHUB_CLIENT_ID=your-github-client-id \
    GITHUB_CLIENT_SECRET=your-github-client-secret
```

## Step 9: Verify Deployment

1. Navigate to your Static Web App URL: `https://[your-app-name].azurestaticapps.net`
2. Test the following features:
   - Homepage loads correctly
   - Blog posts are displayed
   - Search functionality works
   - RSS feed is accessible at `/api/feed?format=rss`
   - Admin stats endpoint requires authentication at `/api/admin/stats`
   - Content moderation API works at `/api/moderate`

### Test Checklist

```bash
# Test homepage
curl https://[your-app-name].azurestaticapps.net

# Test search API
curl "https://[your-app-name].azurestaticapps.net/api/search?q=azure"

# Test RSS feed
curl "https://[your-app-name].azurestaticapps.net/api/feed?format=rss"

# Test content moderation (should require auth or rate limit)
curl -X POST https://[your-app-name].azurestaticapps.net/api/moderate \
  -H "Content-Type: application/json" \
  -d '{"content":"test content","contentType":"text"}'
```

## Step 10: Monitor and Scale

### Application Insights

Enable Application Insights for monitoring:

```bash
# Create Application Insights resource
az monitor app-insights component create \
  --app blog-insights \
  --location eastus \
  --resource-group BlogEngineRG

# Get instrumentation key
INSTRUMENTATION_KEY=$(az monitor app-insights component show \
  --app blog-insights \
  --resource-group BlogEngineRG \
  --query instrumentationKey \
  --output tsv)

# Add to Static Web App settings
az staticwebapp appsettings set \
  --name my-blog-engine \
  --resource-group BlogEngineRG \
  --setting-names \
    APPLICATIONINSIGHTS_CONNECTION_STRING="InstrumentationKey=$INSTRUMENTATION_KEY"
```

### Scaling

Azure Static Web Apps automatically scales based on demand. For the Standard plan:

- Unlimited bandwidth
- Custom domains with free SSL
- Staging environments
- Custom authentication providers
- 99.95% SLA

## Troubleshooting

### Build Fails

**Check GitHub Actions logs:**
1. Go to your repository → Actions
2. Click on the failed workflow
3. Review the logs for errors

**Common issues:**
- Missing environment variables
- TypeScript compilation errors
- Test failures
- Dependency installation issues

**Solutions:**
```bash
# Locally test the build
npm run build

# Run tests
npm test

# Check TypeScript
npm run type-check
```

### API Functions Not Working

**Check Function App logs:**
```bash
az staticwebapp functions logs \
  --name my-blog-engine \
  --resource-group BlogEngineRG
```

**Common issues:**
- Missing environment variables in Azure
- CORS configuration issues
- Authentication problems

**Solutions:**
```bash
# Verify app settings
az staticwebapp appsettings list \
  --name my-blog-engine \
  --resource-group BlogEngineRG

# Test API locally
npm install -g @azure/static-web-apps-cli
swa start dist --api-location api
```

### Content Safety API Errors

**Check API credentials:**
```bash
# Verify the endpoint is accessible
curl $AZURE_CONTENT_SAFETY_ENDPOINT

# List API keys
az cognitiveservices account keys list \
  --name blog-content-safety \
  --resource-group BlogEngineRG
```

**Common issues:**
- Invalid API key
- Endpoint URL incorrect
- Quota exceeded
- Region mismatch

**Solutions:**
- Regenerate API key
- Check Azure portal for quota usage
- Verify endpoint URL format
- Enable offline mode as fallback

### Performance Issues

**Run Lighthouse audit:**
```bash
npm install -g @lhci/cli
lhci autorun --config=./lighthouserc.json
```

**Check CDN caching:**
- Verify Cache-Control headers
- Check static asset delivery
- Review API response times

## Rollback

If you need to rollback a deployment:

```bash
# List deployments
az staticwebapp environment list \
  --name my-blog-engine \
  --resource-group BlogEngineRG

# Delete a specific environment (preview deployment)
az staticwebapp environment delete \
  --name my-blog-engine \
  --resource-group BlogEngineRG \
  --environment-name [environment-id]
```

For production rollback:
1. Go to GitHub → Actions
2. Find the last successful deployment
3. Re-run the workflow

## Best Practices

1. **Use staging environments** for testing before production
2. **Enable branch previews** in GitHub Actions
3. **Monitor Application Insights** for errors and performance
4. **Set up alerts** for critical metrics
5. **Regularly update dependencies** and scan for vulnerabilities
6. **Backup content** in a separate Git repository
7. **Use infrastructure as code** (ARM templates or Terraform)
8. **Implement automated testing** in CI/CD pipeline
9. **Configure CDN rules** for optimal caching
10. **Review security headers** and CSP policies

## Cost Optimization

Azure Static Web Apps pricing:

- **Free tier**: Perfect for personal blogs
  - 100 GB bandwidth/month
  - 0.5 GB storage
  - 2 custom domains
  
- **Standard tier**: For production sites
  - Unlimited bandwidth
  - 10 GB storage
  - Unlimited custom domains
  - Staging environments
  - ~$9/month

Azure Content Safety:
- **Standard**: Pay-as-you-go
  - 1,000 text records/month free
  - $1 per 1,000 text records after

**Tips to reduce costs:**
1. Use offline content filtering when possible
2. Enable hybrid mode for Content Safety
3. Implement client-side caching
4. Use CDN for static assets
5. Optimize images before upload

## Support

For deployment issues:
- Azure Support: https://azure.microsoft.com/support/
- GitHub Issues: https://github.com/YOUR_USERNAME/BlogEngine/issues
- Community Forum: https://github.com/Azure/static-web-apps/discussions

---

**Next Steps:**
- [Configure custom themes](../src/themes/README.md)
- [Create custom plugins](../src/plugins/README.md)
- [Setup monitoring](../docs/monitoring.md)
- [Performance optimization](../docs/performance.md)
