# Contributing to AMA & Spaces English Coach

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/ama-spaces-english-coach.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Commit: `git commit -m "Add your feature"`
6. Push: `git push origin feature/your-feature-name`
7. Open a Pull Request

## Development Setup

See [INSTALL.md](./INSTALL.md) for detailed installation instructions.

Quick setup:
```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

## Code Style

- Use TypeScript for all new code
- Follow existing code style and patterns
- Use meaningful variable and function names
- Add comments for complex logic
- Run linter before committing: `npm run lint`

## Testing

- Write tests for new features
- Ensure all tests pass: `npm test`
- Test manually in the browser

## Commit Messages

Use clear, descriptive commit messages:

- `feat: Add new practice module`
- `fix: Fix transcription bug in AMA simulation`
- `docs: Update installation instructions`
- `refactor: Improve LLM adapter error handling`

## Pull Request Process

1. Update documentation if needed
2. Ensure all tests pass
3. Update CHANGELOG.md if applicable
4. Request review from maintainers

## Questions?

Open an issue for questions or discussions.

