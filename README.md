# EGYLearn-Hub

**Live demo:** https://ziadtaham.github.io/egylearn-hub/

A fullstack educational platform and learning management system (LMS) designed for structured course delivery, student tracking, assignments, and academic messaging.

## Overview

EGYLearn-Hub provides an integrated environment for instructors and students in Egyptian academic settings. Features include multi-role dashboards (student, instructor, admin), course syllabus management, video lecture streaming, submission workflows for assignments, direct instructor-student messaging, and grade tracking.

## Monorepo Architecture

Structured as a pnpm workspace with separated presentation and API services:

```
EGYLearn-Hub/
├── artifacts/
│   ├── edu-platform/              # LMS Frontend Application (Vite + React)
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── Home.tsx             # Landing portal & featured courses
│   │   │   │   ├── Dashboard.tsx        # Role-based student & instructor dashboard
│   │   │   │   ├── Courses.tsx          # Course discovery and catalog
│   │   │   │   ├── CourseDetail.tsx     # Syllabus, enrolled students, prerequisites
│   │   │   │   ├── Lectures.tsx         # Lecture browser and schedule
│   │   │   │   ├── LectureDetail.tsx    # Video player and lecture notes
│   │   │   │   ├── Assignments.tsx      # Due assignments and status overview
│   │   │   │   ├── AssignmentDetail.tsx # Problem description and submission portal
│   │   │   │   ├── Messages.tsx         # Real-time academic communications
│   │   │   │   ├── Progress.tsx         # Gradebook and milestone tracker
│   │   │   │   ├── Admin.tsx            # Institutional user & course administration
│   │   │   │   ├── Login.tsx            # Session authentication
│   │   │   │   └── Register.tsx         # Student onboarding
│   │   │   ├── components/              # Radix UI and custom design components
│   │   │   ├── hooks/                   # Auth, theme, and query hooks
│   │   │   ├── App.tsx                  # Client router
│   │   │   └── index.css                # Academic theme styling
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   └── package.json
│   ├── api-server/                # Express Backend Service
│   │   ├── src/
│   │   │   ├── routes/                  # REST endpoints (courses, assignments, auth)
│   │   │   ├── middlewares/             # JWT verification and error handlers
│   │   │   ├── lib/logger.ts            # Pino structured HTTP logger
│   │   │   ├── app.ts                   # Express server config
│   │   │   └── index.ts                 # Bootstrap
│   │   └── package.json
│   └── mockup-sandbox/            # Prototyping sandbox for learning widgets
├── server.cjs                     # Production server entrypoint
├── pnpm-workspace.yaml            # Monorepo configuration
└── package.json
```

## Technology Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 18, TypeScript, Tailwind CSS, Lucide Icons |
| Routing | Wouter |
| Backend | Node.js, Express, Pino Structured Logger |
| Authentication | Token-based auth (JWT) with role permissions (Student, Instructor, Admin) |
| Monorepo | pnpm workspace |
| Bundler | Vite 5, esbuild |

## Core Functional Modules

- **Course Management**: Curriculum structuring, lecture sequencing, and student enrollment controls.
- **Assignment Pipeline**: Deadlines, file submissions, grading records, and instructor feedback loops.
- **Academic Messaging**: Direct messaging between enrolled students and course instructors.
- **Student Progress Analytics**: Visual completion indicators, grade averages, and attendance tracking.

## Local Setup

```bash
# Install dependencies across all workspace artifacts
pnpm install

# Run the LMS web interface
pnpm --filter edu-platform dev

# Run the backend API service
pnpm --filter api-server dev

# Type check the entire workspace
pnpm check
```
