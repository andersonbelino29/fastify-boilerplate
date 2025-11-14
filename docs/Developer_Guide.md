# 🔵 Auth-starter demo Backend Developer Guide

## 1. Technology Stack

- **Language**: TypeScript
- **Framework**: Fastify
- **Database**: PostgreSQL
- **ORM**: PrismaORM
- **API Style**: REST APIs
- **API Documentation**: Swagger (OpenAPI)

## 2. Architecture & Best Practices

- Use modular folder structure:

```
src/
  ├── app.ts       → Initializes and sets up the core Fastify app.
  ├── config/      → Configuration files and constants for app settings.
  ├── controllers/ → Route handlers managing incoming requests and responses.
  ├── lib/         → Database connection
  ├── plugins/     → Fastify plugins for middleware, auth, CORS, error handling, etc.
  ├── routes/      → Route definitions organized by version and feature.
  ├── schema/      → Zod schemas for request validation and typing.
  ├── scripts/     → Custom utility scripts
  ├── server.ts    → Entry point to start the server and bind routes/plugins.
  ├── services/    → Business logic layer handling data manipulation and operations.
  ├── template/    → Logic and files related to email templates.
  ├── tests/       → Contains unit and integration tests (WIP).
  ├── types/       → Custom TypeScript type declarations and augmentations.
  └── utils/       → General utility functions used across the application.
```

- API versioning must start at `/v1`.
- Use appropriate HTTP methods:
  - `GET` → Retrieve data
  - `POST` → Create new resource
  - `PUT` → Update existing resource
  - `DELETE` → Remove resource

## 3. Validation

- **All input must be validated on the backend.** Never trust frontend input.
- Validation should be enforced.

## 4. Documentation

- Maintain Swagger documentation for all endpoints.
- Keep `/docs` folder up to date with required documents.

## 5. Error Handling & Logging

- Centralized error handling middleware.
- Return clear, structured error messages.
- Log errors using a proper logger (e.g., Winston, Pino).

## 6. Testing & Quality

- **Unit tests are mandatory.**
- Integration tests will be added later.
- Lint, test, and build checks must pass before merging code.
- **Testing framework to be chosen and documented later.**

## 7. Version Control & Workflow

- **Branching**:

  - Default branch is `main`.
  - **Jira Branch Naming Convention**:
    - Always include Jira ticket number at the beginning
    - Use descriptive names after the ticket number
    - Separate words with hyphens (-) or underscores (\_)
    - Keep names concise but meaningful
    - Format: `<JIRA_TICKET_NUMBER>-<short-description>`
    - Examples:
      - `PROJ-123-add-user-authentication`
      - `PROJ-456-fix-login-bug`
      - `PROJ-789-implement-payment-gateway`
    - For feature branches: `feature/PROJ-123-add-user-authentication`
    - For bug fixes: `bugfix/PROJ-456-fix-login-bug`
    - For hotfixes: `hotfix/PROJ-789-critical-security-fix`
    - For update: `update/PROJ-789-critical-security-fix`
    - Additional tips:
      - Use lowercase letters
      - Avoid special characters
      - Don't use spaces
      - Use present tense
      - Use imperative mood (e.g., "add" instead of "adding")

- **Commit Messages**:

  - Follow **Conventional Commits**:
    - `feat: <JIRA_TICKET_NUMBER> add X feature`
    - `fix: <JIRA_TICKET_NUMBER> resolve Y bug`
    - `chore: Update dependencies`
    - `docs: Update README`
    - `refactor: <JIRA_TICKET_NUMBER> improve code structure`

- **Commit Hygiene**:

  - Commit regularly, small commits over large ones.
  - Informative and clear commit messages.

- **Code Reviews**:
  - All code reviews will be done **in meetings**.

## 8. Environment & Configuration

- Store configuration variables in `.env` file.
- Provide `.env.example` with required variables.
- Never commit secrets to the repository.

## 9. Communication & Collaboration

- All team communication happens via **Slack**.
- Any blockers, questions, or concerns must be raised early.
- Code reviews will be done **in meetings**.

## 10. CI/CD

- For setting up Continuous Integration and Continuous Deployment (CI/CD), please refer to the [CI/CD workflow document](./CICD_SETUP/CICD_WORKFLOW.md)
- For deploying the application to the test environment, please review the [Test Environment Deployment Guide](./CICD_SETUP/ENVIORNMENT_SETUP.md)
- **CI/CD Production setup is tracked in a separate ticket and will be added later.**

## 11. Asset Management

For detailed information about asset management, please refer to [Asset Management Documentation](./ASSET/ASSET_MANAGEMENT.md).

Key points about our asset management system:

### Configuration

- Uses AWS S3 for file storage
- Requires AWS credentials in `.env`:
  ```env
  AWS_REGION=your-region
  AWS_ACCESS_KEY_ID=your-access-key
  AWS_SECRET_ACCESS_KEY=your-secret-key
  AWS_S3_BUCKET_NAME=your-bucket-name
  ```
- Configurable file size limits and expiration times in `src/config/settings.ts`

### Security

- All routes require JWT authentication
- Files accessed via signed URLs only
- Public access blocked at bucket level
- File size and type validation
- Environment-specific S3 buckets

For complete documentation for asset upload including request/response formats, error handling, and implementation details, see the [full asset management guide](./ASSET/ASSET_MANAGEMENT.md).

---

### ✅ This guide will evolve based on team feedback and operational needs.

**To Do:**

- [ ] Choose and document testing framework
- [ ] Add logging setup
