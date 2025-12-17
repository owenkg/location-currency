# Test Structure

This directory contains all test files organized by test type.

## Directory Structure

```
test/
├── unit/          # Unit tests (isolated component tests)
├── integration/   # Integration tests (component interaction tests)
├── e2e/           # End-to-end tests (full application tests)
├── jest-unit.json # Jest configuration for unit tests
└── jest-e2e.json  # Jest configuration for e2e tests
```

## Running Tests

### Run all unit tests
```bash
npm run test:unit
```

### Run all e2e tests
```bash
npm run test:e2e
```

### Run all tests (default: unit tests)
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage
```bash
npm run test:cov
```

## Test Types

### Unit Tests (`test/unit/`)
- **Purpose**: Test individual components in isolation
- **Location**: `test/unit/*.spec.ts`
- **Examples**: 
  - `app.service.spec.ts` - Tests AppService methods
  - `app.controller.spec.ts` - Tests AppController methods
  - `jwt.strategy.spec.ts` - Tests JwtStrategy validation

### Integration Tests (`test/integration/`)
- **Purpose**: Test interactions between multiple components
- **Location**: `test/integration/*.spec.ts`
- **Status**: Ready for future integration tests

### E2E Tests (`test/e2e/`)
- **Purpose**: Test the full application flow
- **Location**: `test/e2e/*.e2e-spec.ts`
- **Examples**:
  - `app.e2e-spec.ts` - Tests HTTP endpoints

## Configuration

- **Unit tests**: Use `jest-unit.json` configuration
- **E2E tests**: Use `jest-e2e.json` configuration
- Both configurations include module name mapping for `src/` imports

