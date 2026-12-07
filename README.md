# Kivora

Kivora is a planning-first productivity workspace with a Midnight Momentum visual identity.

## V1 features
- Dense planning dashboard with completion, priorities, categories, and next-task summaries
- Task creation, completion, deletion, filtering, category, and priority
- Daily schedule and weekly overview surfaces
- Browser-local persistence using LocalStorage
- Responsive desktop and mobile layouts

## Stack
- Next.js App Router
- React + TypeScript
- Custom CSS
- LocalStorage (no account or backend required)

## Run locally
```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current limitations
The schedule and weekly overview are presentation scaffolds in V1; tasks are persisted locally in the current browser. The planning note is a static helper, not a connected AI assistant.