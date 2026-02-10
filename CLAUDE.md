# MealMate — Development Progress

## Project Overview
Personal meal planning web app: browse/search recipes from Spoonacular, save favorites, AI-generated weekly meal plans, consolidated grocery lists. Fullstack Next.js on Vercel.

## Key Decisions & Assumptions
- **LLM API**: Using OpenAI-compatible API (configurable endpoint). Default client uses `openai` npm package with base URL override so it works with OpenAI, Groq, Together, OpenRouter, Ollama, etc.
- **Spoonacular**: Code expects `SPOONACULAR_API_KEY` in env. Graceful fallback with empty results if not set.
- **DB**: PostgreSQL via Prisma (Neon for both local dev and production).
- **Auth**: NextAuth.js v5 with Credentials provider, bcrypt, JWT sessions.
- **Package Manager**: pnpm

## Iteration Log

### Iteration 1 — Scaffolding & Foundation
- [x] Created Next.js 14 app with App Router
- [x] Configured Tailwind CSS
- [x] Set up Prisma with full schema (User, Recipe, Ingredient, MealPlan, MealPlanEntry)
- [x] Created `.env.example` and `.env.local`
- [x] Set up project structure per design doc
- [x] Configured NextAuth v5 with credentials provider
- [x] Built root layout with Navbar
- [x] Built login/register pages
- [x] Built Prisma client singleton
- [x] Built Spoonacular API client
- [x] Built LLM API client
- [x] Built auth API routes and middleware

### Iteration 2 — Recipe System
- [x] Recipe API routes (CRUD + Spoonacular search proxy)
- [x] Recipe browse/search page
- [x] Recipe detail page
- [x] RecipeCard and RecipeSearch components
- [x] Save Spoonacular recipe to local DB

### Iteration 3 — Meal Plans
- [x] Meal plan API routes (CRUD + entries)
- [x] Meal plan list page
- [x] Create new meal plan page
- [x] Meal plan weekly grid view
- [x] Add/remove recipes from plan

### Iteration 4 — AI Generation & Grocery List
- [x] AI meal plan generation endpoint
- [x] GeneratePlanModal component
- [x] Grocery list aggregation logic
- [x] Grocery list page with categories
- [x] User preferences API

### Iteration 5 — Polish
- [ ] Loading states and error boundaries
- [ ] Responsive design pass
- [ ] Seed data
- [ ] Final testing

## Environment Variables Needed
```
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
NEXTAUTH_SECRET="<random-string>"
NEXTAUTH_URL="http://localhost:3000"
SPOONACULAR_API_KEY="<your-key>"
LLM_API_BASE_URL="https://api-gateway-252332699398.us-central1.run.app/ai"
LLM_API_KEY="<your-key>"
LLM_MODEL="gpt-4o-mini"
```

## How to Run
```bash
pnpm install
pnpm db:push
pnpm db:seed  # optional
pnpm dev
```
