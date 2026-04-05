# Repository Guidelines

## Project Structure & Module Organization
This repository contains a Vite + React frontend at the repo root and a Spring Boot backend in [`backend/`](C:\Users\Khanh\Desktop\EduPlatform-Pro\backend).

- Frontend app entry: `index.tsx`, `App.tsx`
- Page-level UI: `pages/`
- Reusable UI: `components/`
- Shared client types and API helpers: `types.ts`, `api.ts`
- Backend source: `backend/src/main/java/com/example/app/`
- Backend config: `backend/src/main/resources/application.yml`
- Local database files: `backend/data/`

There is no dedicated frontend test directory yet. Backend tests should live under `backend/src/test/java/`.

## Build, Test, and Development Commands
- `npm.cmd install`: install frontend dependencies
- `npm.cmd run dev`: start the Vite frontend locally
- `npm.cmd run build`: create a production frontend build
- `node node_modules/typescript/bin/tsc --noEmit`: run frontend type-checking
- `mvn spring-boot:run` (from `backend/`): start the Spring Boot API
- `mvn test` (from `backend/`): run backend tests
- `mvn package` (from `backend/`): build the backend artifact

Run frontend commands from the repository root and Maven commands from `backend/`.

## Coding Style & Naming Conventions
Use TypeScript and Java with 2-space indentation in frontend files and standard Java formatting in backend files. Prefer:

- `PascalCase` for React components and page files
- `camelCase` for variables, functions, and hooks
- `UPPER_SNAKE_CASE` for constants shared across a module
- Feature-oriented naming such as `AdminRevenue.tsx`, `EnrollmentService.java`

Keep API field names aligned with backend DTOs. Avoid introducing mock-only fields without matching backend support.

## Testing Guidelines
Frontend changes should pass `tsc --noEmit` at minimum. For backend changes, add Spring Boot tests under `backend/src/test/java/` when touching services, controllers, or security rules. Name tests after the target class, for example `UserServiceTest` or `AuthControllerTest`.

## Commit & Pull Request Guidelines
Recent history uses short conventional-style messages such as:

- `feat(auth): add auth flow and session persistence`
- `feat: Initialize EduPlatform Pro project`

Prefer `type(scope): summary` where possible. PRs should include:

- a short problem/solution description
- impacted pages or endpoints
- screenshots for UI changes
- verification steps (`tsc`, manual flows, API checks)

## Security & Configuration Tips
Do not commit real secrets in `.env` or backend config. Keep `VITE_API_URL`, JWT settings, and database credentials environment-specific. Validate auth-sensitive changes against both student and admin flows.
