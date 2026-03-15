# EcoLearn - Sustainable Living Education Platform

## Overview

A full-stack web application for sustainable living education with role-based access for students and administrators.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: Session-based (express-session + bcryptjs)
- **Build**: esbuild (CJS bundle)

## Demo Credentials

- **Admin**: admin@ecolearn.com / admin123
- **Student**: user@ecolearn.com / user123

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── eco-learn/          # React + Vite frontend
│   └── api-server/         # Express API server
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
│   └── src/seed.ts         # Database seeder
```

## Features

### Student (User Role)
- Dashboard with eco points, level progress, recent activity
- Browse lessons by category and difficulty (6 lessons seeded)
- Mark lessons complete to earn eco points
- Browse and join community eco projects (4 projects seeded)
- Resource library with articles, guides, videos, tools, websites
- Personal eco goals tracker (create, update progress, complete, delete)

### Admin Role
- Admin dashboard with platform statistics and charts
- Manage lessons (create, edit, publish/draft, delete)
- Manage projects (create, edit, delete)
- Manage resources (create, edit, delete)
- View all registered users

## Database Schema

- `users` - User accounts with roles and eco points
- `lessons` - Educational content with category/difficulty/status
- `lesson_completions` - User lesson completion tracking
- `projects` - Community eco projects with steps/materials
- `project_participants` - User project enrollment
- `resources` - External learning resources
- `goals` - Personal eco goals with progress tracking

## API Endpoints

All endpoints at `/api/...`

- `GET/POST /auth/me|login|register|logout`
- `GET /lessons` - Public lesson browsing
- `POST /lessons/:id/complete` - Mark lesson done
- `GET /projects` - Browse projects
- `POST /projects/:id/join` - Join project
- `GET /resources` - Browse resources
- `GET /progress` - Personal progress stats
- `GET/POST /goals` - Goals CRUD
- `PATCH/DELETE /goals/:id`
- `GET /admin/stats|users|lessons|projects|resources`
- Full CRUD on all admin endpoints

## Eco Points & Levels

- Eco Seedling: 0-99 pts
- Eco Explorer: 100-299 pts
- Eco Champion: 300-699 pts
- Eco Guardian: 700-1499 pts
- Eco Hero: 1500+ pts

## Content Categories

- renewable_energy, waste_reduction, eco_lifestyle, water_conservation, sustainable_food
