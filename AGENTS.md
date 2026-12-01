# AGENTS.md

## Project Overview

- **Project**: CallKaro
- **Workspace Root**: `E:\coding\callKaro`
- **Frontend Directory**: `frontend/`
- **Backend Directory**: `backend/`

## Tech Stack

### Frontend
- **Runtime & Bundler**: Bun (`1.3.5`)
- **Framework**: React 19 + TypeScript
- **Styling**: Tailwind CSS v4 (`tailwindcss`, `bun-plugin-tailwind`, `tw-animate-css`)
- **UI Components**: shadcn/ui (`new-york` style, `neutral` base color, CSS variables enabled, `lucide-react` icons)

### Backend
- **Runtime**: Bun (`1.3.5`)
- **Framework**: Express 5 + TypeScript
- **Database**: MongoDB + Mongoose
- **Validation & Auth**: Zod, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **Logging**: Winston + Morgan

## Directory Structure

```text
callKaro/
├── AGENTS.md
├── package.json                 # Root workspace & scripts (dev, build, format)
├── .prettierrc                  # Shared Prettier configuration
├── .prettierignore              # Prettier ignore rules
├── .gitignore                   # Root Git ignore rules
├── .gitattributes               # Git line-ending & binary rules
├── .editorconfig                # Editor formatting defaults
├── backend/                     # Express 5 + TypeScript + MongoDB API
└── frontend/
    ├── bunfig.toml              # Enables bun-plugin-tailwind for Bun.serve static/HTML routes
    ├── components.json          # shadcn/ui configuration
    ├── package.json             # Dependencies and scripts
    ├── tsconfig.json            # TypeScript config with @/* -> ./src/* path alias
    └── src/
        ├── index.ts             # Bun.serve HTTP server with HMR
        ├── index.html           # HTML entry point
        ├── index.css            # Tailwind v4 imports & shadcn/ui theme CSS variables
        ├── frontend.tsx         # React createRoot entry point
        ├── App.tsx              # Root React component
        ├── lib/
        │   └── utils.ts         # cn() class-merging helper (clsx + tailwind-merge)
        └── components/
            └── ui/
                └── button.tsx   # shadcn/ui Button component
```

## Commands

### Root (run from `E:\coding\callKaro\`)

- **Install all dependencies**: `bun install`
- **Start frontend + backend (dev)**: `bun dev` (`bun --filter '*' dev`)
- **Start frontend only (dev)**: `bun run dev:frontend`
- **Start backend only (dev)**: `bun run dev:backend`
- **Build all**: `bun run build`
- **Format entire repo**: `bun run format` (`bunx prettier --write .`)
- **Check formatting across repo**: `bun run format:check` (`bunx prettier --check .`)
- **Lint backend**: `bun run lint`
- **Typecheck backend**: `bun run typecheck`
- **Test backend**: `bun test`
- **Docker up (build & start all services)**: `bun run docker:up` (`docker compose up --build -d`)
- **Docker down**: `bun run docker:down` (`docker compose down`)
- **Docker logs**: `bun run docker:logs` (`docker compose logs -f`)

### Frontend (run from `frontend/`)

- **Install dependencies**: `bun install`
- **Start dev server (HMR)**: `bun dev` (`bun --hot src/index.ts`)
- **Production build**: `bun run build` (`bun build src/index.html --outdir=dist --minify --plugin=bun-plugin-tailwind`)
- **Start production server**: `bun start` (`NODE_ENV=production bun src/index.ts`)
- **Format code**: `bun run format` (`bunx prettier --write .`)
- **Check formatting**: `bun run format:check` (`bunx prettier --check .`)
- **Add shadcn/ui components**: `bunx --bun shadcn@latest add <component>`

### Backend (run from `backend/`)

- **Install dependencies**: `bun install`
- **Start dev server (watch)**: `bun dev` (`bun --watch src/server.ts`)
- **Production build**: `bun run build` (`bun build src/server.ts --outdir=dist --target=bun`)
- **Start server**: `bun start` (`bun src/server.ts`)
- **Typecheck**: `bun run typecheck` (`tsc --noEmit`)
- **Lint**: `bun run lint` (`bunx eslint .`)
- **Format code**: `bun run format` (`bunx prettier --write .`)
- **Check formatting**: `bun run format:check` (`bunx prettier --check .`)
- **Tests**: `bun test`

## Conventions

- Use the `@/*` import alias for files under `frontend/src/` (e.g., `@/components/ui/button`, `@/lib/utils`).
- Keep UI primitives in `frontend/src/components/ui/` and shared utilities in `frontend/src/lib/`.
- Tailwind CSS v4 is configured via `@import "tailwindcss";` and `@theme inline` in `frontend/src/index.css` (no `tailwind.config.js` is used).
