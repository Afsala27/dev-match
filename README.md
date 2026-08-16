# DevMatch

DevMatch is a graph-powered developer job matching application built for the Wexa AI CognoDB take-home assignment. It models developers, skills, companies, projects, and jobs as a connected graph, then uses Cypher traversals to recommend jobs based on shared skills and meaningful prior project relationships.

The application includes:

- Express + TypeScript API backed by CognoDB through the official Neo4j JavaScript driver
- React + Vite frontend for browsing developers, jobs, profiles, and recommendations
- Seed script with realistic developer, project, company, skill, and job data
- Parameterized Cypher queries for profile lookup, job listing, and graph-based recommendations
- Unit tests for controllers and service-layer database mapping

## Assignment Context

The attached assignment asks for a small complete application backed by CognoDB, a managed graph database that speaks openCypher over Bolt and works with Neo4j drivers. The README must explain the use case, justify the graph database choice, document the data model, explain the main queries, and provide setup/run instructions.

This repository implements that requirement as a developer-to-job matching tool.

## Use Case

Hiring platforms usually match candidates to jobs by comparing flat keyword lists. DevMatch goes further by treating a developer's background as a graph:

- A developer has skills.
- A developer worked on projects.
- Projects used skills.
- Projects were built for companies.
- Companies post jobs.
- Jobs require skills.

This makes it possible to rank jobs by direct skill overlap and also surface relevant experience, such as a developer who previously built a project for the same company that posted a matching job.

## Why A Graph Database?

A graph database is a good fit because the important questions are relationship-driven:

- Which jobs require skills that this developer already has?
- Which companies has this developer indirectly worked with through projects?
- Which recommendations have both skill overlap and past project/company context?
- How do developers, projects, skills, companies, and jobs connect across multiple hops?

In a relational schema, these queries would require repeated joins across developer skills, job skills, projects, companies, and jobs. The recommendation query naturally reads as a path in Cypher:

cypher
(Developer)-[:HAS_SKILL]->(Skill)<-[:REQUIRES]-(Job)


And the more relationship-heavy experience signal is another traversal:

cypher
(Developer)-[:WORKED_ON]->(Project)-[:BUILT_FOR]->(Company)-[:POSTED]->(Job)


CognoDB lets the application express these paths directly instead of reconstructing relationships through join-heavy table logic.

## Tech Stack

Backend:

- Node.js
- Express 5
- TypeScript
- Neo4j JavaScript driver
- CognoDB over Bolt
- Vitest

Frontend:

- React 19
- Vite
- TypeScript
- CSS modules via standard CSS files

## Project Structure

```text
.
├── src
│   ├── controllers
│   │   ├── developerController.ts
│   │   ├── jobController.ts
│   │   └── controllers.test.ts
│   ├── db
│   │   ├── neo4j.ts
│   │   └── session.ts
│   ├── routes
│   │   ├── developerRoutes.ts
│   │   └── jobRoutes.ts
│   ├── services
│   │   ├── developerService.ts
│   │   ├── developerService.test.ts
│   │   ├── jobService.ts
│   │   └── jobService.test.ts
│   └── server.ts
├── scripts
│   ├── seed.ts
│   └── seedData.ts
├── frontend
│   ├── src
│   │   ├── api.ts
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── main.tsx
│   └── vite.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Graph Data Model

### Node Labels

| Label | Key Properties | Purpose |
| --- | --- | --- |
| `Developer` | `id`, `name`, `email`, `experienceYears` | Candidate/developer profile |
| `Skill` | `id`, `name`, `category` | Technical skill such as Node.js, React, AWS |
| `Company` | `id`, `name`, `industry`, `location` | Company that owns projects and posts jobs |
| `Project` | `id`, `name`, `description` | Past work completed by a developer |
| `Job` | `id`, `title`, `description`, `location`, `employmentType` | Open role posted by a company |

### Relationship Types

| Relationship | Meaning |
| --- | --- |
| `(Developer)-[:HAS_SKILL]->(Skill)` | Developer knows a skill |
| `(Developer)-[:WORKED_ON]->(Project)` | Developer worked on a project |
| `(Project)-[:USES_SKILL]->(Skill)` | Project involved a skill |
| `(Project)-[:BUILT_FOR]->(Company)` | Project was built for a company |
| `(Company)-[:POSTED]->(Job)` | Company posted a job |
| `(Job)-[:REQUIRES]->(Skill)` | Job requires a skill |

### Diagram

```mermaid
graph LR
  Developer((Developer))
  Skill((Skill))
  Project((Project))
  Company((Company))
  Job((Job))

  Developer -->|HAS_SKILL| Skill
  Developer -->|WORKED_ON| Project
  Project -->|USES_SKILL| Skill
  Project -->|BUILT_FOR| Company
  Company -->|POSTED| Job
  Job -->|REQUIRES| Skill
```

## Seed Data

The seed data is defined in `scripts/seedData.ts` and loaded by `scripts/seed.ts`.

Current dataset:

- 10 skills
- 5 developers
- 5 companies
- 8 projects
- 10 jobs

The seed script clears the existing graph with `MATCH (n) DETACH DELETE n`, then creates all nodes and relationships using parameterized queries.

Run it with:

```bash
npm run seed
```

## Main Cypher Queries

### List Developers

Used by `GET /api/developers`.

```cypher
MATCH (d:Developer)
RETURN
  d.id AS id,
  d.name AS name,
  d.email AS email,
  d.experienceYears AS experienceYears
ORDER BY d.name
```

This powers the developer selection view in the frontend.

### Developer Profile

Used by `GET /api/developers/:id`.

```cypher
MATCH (d:Developer {id: $developerId})
OPTIONAL MATCH (d)-[:HAS_SKILL]->(s:Skill)
OPTIONAL MATCH (d)-[:WORKED_ON]->(p:Project)
OPTIONAL MATCH (p)-[:BUILT_FOR]->(c:Company)
RETURN
  d.id AS id,
  d.name AS name,
  d.email AS email,
  d.experienceYears AS experienceYears,
  collect(DISTINCT {
    id: s.id,
    name: s.name,
    category: s.category
  }) AS skills,
  collect(DISTINCT {
    id: p.id,
    name: p.name,
    description: p.description,
    company: c.name
  }) AS projects
```

This query uses parameterized lookup through `$developerId` and gathers the developer's connected skills and projects.

### List Jobs

Used by `GET /api/jobs`.

```cypher
MATCH (c:Company)-[:POSTED]->(j:Job)
OPTIONAL MATCH (j)-[:REQUIRES]->(s:Skill)
RETURN
  j.id AS id,
  j.title AS title,
  j.description AS description,
  j.location AS location,
  j.employmentType AS employmentType,
  c.id AS companyId,
  c.name AS company,
  collect(DISTINCT s.name) AS requiredSkills
ORDER BY j.title
```

This query returns all available jobs with their posting company and required skills.

### Job Recommendations

Used by `GET /api/developers/:id/recommendations`.

```cypher
MATCH (d:Developer {id: $developerId})
      -[:HAS_SKILL]->(s:Skill)
      <-[:REQUIRES]-
      (j:Job)

WITH
  d,
  j,
  collect(DISTINCT s.name) AS matchingSkills

MATCH (j)-[:REQUIRES]->(requiredSkill:Skill)

OPTIONAL MATCH (d)-[:WORKED_ON]->(p:Project)
               -[:BUILT_FOR]->(c:Company)
               -[:POSTED]->(j)

WITH
  j,
  matchingSkills,
  count(DISTINCT requiredSkill) AS totalRequiredSkills,
  collect(DISTINCT {
    project: p.name,
    company: c.name
  }) AS connections

RETURN
  j.id AS id,
  j.title AS title,
  j.description AS description,
  j.location AS location,
  j.employmentType AS employmentType,
  matchingSkills,
  size(matchingSkills) AS matchingSkillCount,
  totalRequiredSkills,
  round(100.0 * size(matchingSkills) / totalRequiredSkills) AS matchScore,
  connections
ORDER BY matchScore DESC, j.title ASC
```

This is the core graph query. It includes:

- A direct skill-to-job traversal: `Developer -> Skill <- Job`
- A multi-hop traversal for relevant experience: `Developer -> Project -> Company -> Job`
- A computed match score based on the number of matching required skills
- Parameterized input through `$developerId`

The multi-hop relationship signal is where the graph model is especially useful. It can show that a recommendation is not just based on skills, but also connected to past project/company experience.

## API Endpoints

Base URL for local backend:

```text
http://localhost:3000
```

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Checks API and CognoDB connectivity |
| `GET` | `/api/developers` | Lists developers |
| `GET` | `/api/developers/:id` | Returns developer profile, skills, and projects |
| `GET` | `/api/developers/:id/recommendations` | Returns ranked matching jobs |
| `GET` | `/api/jobs` | Lists available jobs with company and required skills |

## Frontend

The frontend is in the `frontend` directory and consumes the API through `frontend/src/api.ts`.

Main user flow:

1. The home screen loads all developers and jobs.
2. A user selects a developer.
3. The app opens a match view immediately and loads the full developer profile and recommendations.
4. The match view shows:
   - Developer name, email, and experience
   - Skills
   - Projects and companies
   - Recommended jobs sorted by match score
   - Matching skills
   - Match percentage
   - Relevant project/company connections when available

UI/UX details:

- Loading states for developers, jobs, and recommendations
- Empty states for no jobs or no recommendations
- Error states when API calls fail
- Responsive layout for mobile and desktop
- Skill chips, job cards, profile sections, and a back navigation flow

## Environment Variables

Create a `.env` file in the project root:

```env
COGNODB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=<your-cognodb-password>
PORT=3000
```

The repository includes `.env.example`. Do not commit real CognoDB credentials.

The frontend currently calls:

```ts
const API_BASE_URL = "http://localhost:3000/api";
```

If the backend is deployed elsewhere, update `frontend/src/api.ts` or replace it with an environment-based Vite variable before deployment.

## CognoDB Setup

1. Go to `https://console.cognodb.com/signup`.
2. Create a CognoDB account.
3. Create a free `c0` instance.
4. Copy the Bolt URI, username, and generated password.
5. Add those values to `.env`.
6. Run the seed script with `npm run seed`.
7. Start the API and frontend.

CognoDB uses openCypher over Bolt, so this project connects with the official Neo4j JavaScript driver.

## Local Setup

Install backend dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

Seed the database:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

In another terminal, start the frontend:

```bash
cd frontend
npm run dev
```

Default local URLs:

- API: `http://localhost:3000`
- Frontend: Vite will print the local URL, usually `http://localhost:5173`

## Build

Build the backend:

```bash
npm run build
```

Start the compiled backend:

```bash
npm start
```

Build the frontend:

```bash
cd frontend
npm run build
```

## Tests

Run backend tests:

```bash
npx vitest run --exclude '**/dist/**'
```

The test suite covers:

- Developer service mapping
- Job service mapping
- Session cleanup when queries fail
- Controller success, not-found, and error responses

Note: if the `dist` folder already exists, the plain `npm test` script may also discover compiled test files under `dist`. Excluding `dist` keeps Vitest focused on the TypeScript source tests.

Run frontend linting:

```bash
cd frontend
npm run lint
```

## Error Handling

The API reads connection details from environment variables and fails early if CognoDB configuration is missing. Runtime database failures are caught in controllers and returned as `500` responses with clear JSON messages.

The `/health` endpoint performs a simple database query and returns:

```json
{
  "status": "ok",
  "message": "CognoDB connection successful"
}
```

If the database is unreachable, it returns:

```json
{
  "status": "error",
  "message": "Database connection failed"
}
```

## Screenshots

Add screenshots after running the app locally or deploying it.

Recommended screenshots:

- Home screen with developer selection and available jobs
- Developer profile screen with skills and projects
- Recommended jobs screen with match scores and relevant experience
- Loading or empty state if you want to show UX completeness

```text
docs/screenshots/home.png
docs/screenshots/developer-profile.png
docs/screenshots/recommendations.png
```

## Hosted Demo And Screen Recording

The assignment requires a hosted application demo link and a short screen recording.

Add these before submission:

```text
Hosted demo: <your deployed app URL>
Screen recording: <your screen recording URL>
GitHub repository: <your GitHub repository URL>
```

## Submission Notes

Submit the repository URL, hosted demo link, and screen recording to `hr@wexa.ai` with the subject:

```text
CognoDB Assignment 2 - <Your Name>
```

Keep the CognoDB instance running until the review is complete.
