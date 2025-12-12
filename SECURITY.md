# Security Policy

## Supported Versions

We actively support the following versions with security updates:

| Version | Supported          |
| ------- | ------------------ |
| 0.x.x   | :white_check_mark: |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to: **your-security-email@example.com**

You should receive a response within 48 hours. If for some reason you do not, please follow up via email to ensure we received your original message.

Please include the following information:

- Type of vulnerability
- Full paths of source file(s) related to the vulnerability
- Location of the affected source code (tag/branch/commit or direct URL)
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the vulnerability

## Security Best Practices

When using this Blog Engine, follow these security best practices:

### Environment Variables
- Never commit `.env` files to version control
- Use Azure Key Vault for production secrets
- Rotate API keys regularly
- Use different credentials for dev/staging/prod

### Content Security
- Enable the AI content filter in production
- Sanitize all user-generated content
- Validate markdown before rendering
- Use CSP headers (already configured)

### API Security
- Enable authentication on admin endpoints
- Implement rate limiting
- Validate all inputs
- Use HTTPS only

### Deployment
- Use SWA managed certificates
- Enable Azure DDoS protection
- Configure proper CORS policies
- Monitor Application Insights for anomalies

## Known Security Considerations

### Markdown Processing
- Uses `marked` with sanitization enabled
- XSS prevention via `sanitize-html`
- No raw HTML execution by default

### AI Content Filter
- Online mode requires network connectivity
- API keys must be secured in Key Vault
- Consider costs for high-volume filtering

### Plugin System
- Only install trusted plugins
- Review plugin code before installation
- Plugins run in same Node context (be cautious)

## Security Updates

Security updates will be released as soon as possible after a vulnerability is confirmed. Updates will be announced via:

- GitHub Security Advisories
- Release notes
- Project README

## Acknowledgments

We appreciate responsible disclosure of security vulnerabilities. Contributors who report valid security issues will be acknowledged in our security hall of fame (unless they prefer to remain anonymous).

---

Thank you for helping keep Azure Static Web Apps Blog Engine secure!
