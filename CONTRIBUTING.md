# Contributing to Azure Static Web Apps Blog Engine

Thank you for your interest in contributing to this project! We welcome contributions from the community.

## 🌟 How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:
- A clear, descriptive title
- Steps to reproduce the issue
- Expected vs actual behavior
- Your environment (OS, Node version, etc.)
- Screenshots if applicable

### Suggesting Features

Feature suggestions are welcome! Please:
- Check if the feature has already been requested
- Provide a clear use case
- Explain how it aligns with the project goals
- Include implementation ideas if possible

### Submitting Pull Requests

1. **Fork the repository** and create a new branch from `main`
2. **Follow the development workflow**:
   ```bash
   # Install dependencies
   npm install
   
   # Run tests
   npm test
   
   # Run linter
   npm run lint
   
   # Format code
   npm run format
   ```

3. **Write tests** for new features or bug fixes
4. **Ensure all tests pass** and code coverage is maintained
5. **Follow code style** guidelines (enforced by ESLint/Prettier)
6. **Write clear commit messages** following conventional commits
7. **Update documentation** if needed
8. **Submit the PR** with a clear description

## 📝 Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow existing patterns and conventions
- Write self-documenting code with clear variable names
- Add JSDoc comments for public APIs
- Keep functions small and focused

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

Examples:
```
feat(blog-engine): add markdown processing pipeline
fix(ai-filter): resolve memory leak in ONNX runtime
docs(readme): update installation instructions
```

### Testing Requirements

- Write unit tests for all new functions
- Maintain >80% code coverage
- Include integration tests for API endpoints
- Test security features thoroughly
- Add fixtures for test data

### Security Guidelines

- Never commit secrets or API keys
- Sanitize all user inputs
- Follow OWASP security best practices
- Use parameterized queries
- Implement rate limiting
- Add security tests for vulnerable code

### Documentation

- Update README.md for user-facing changes
- Add JSDoc comments for public APIs
- Update architecture.md for design changes
- Include code examples in documentation
- Keep the changelog updated

## 🏗️ Project Structure

```
├── src/
│   ├── blog-engine/     # Core blog engine
│   ├── plugins/         # Plugin system
│   └── themes/          # Theme system
├── ai/
│   └── filter/          # AI content filter
├── api/                 # Azure Functions API
├── content/             # Blog content
├── tests/               # Test files
└── docs/                # Documentation
```

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests with UI
npm run test:ui
```

## 🔍 Code Review Process

All submissions require review. We use GitHub pull requests for this purpose:

1. Maintainers will review your PR within 2-3 business days
2. Address any requested changes
3. Once approved, a maintainer will merge your PR
4. Your contribution will be included in the next release

## 🚀 Release Process

- We follow semantic versioning (SemVer)
- Releases are automated via GitHub Actions
- Changelog is auto-generated from commit messages
- npm packages are published automatically

## 🤝 Community Guidelines

- Be respectful and inclusive
- Follow the [Code of Conduct](CODE_OF_CONDUCT.md)
- Help others learn and grow
- Give constructive feedback
- Celebrate contributions

## 📞 Getting Help

- 💬 [GitHub Discussions](https://github.com/yourusername/azure-swa-blog-engine/discussions)
- 🐛 [Issue Tracker](https://github.com/yourusername/azure-swa-blog-engine/issues)
- 📧 Email: your-email@example.com

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Azure Static Web Apps Blog Engine! 🎉
