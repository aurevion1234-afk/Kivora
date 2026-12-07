# Kivora — Project Structure

Planned repository layout for the Kivora productivity application.

```text
Kivora/
├── public/
│   ├── favicon.ico
│   └── images/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   ├── dashboard/
│   │   ├── alarms/
│   │   └── tasks/
│   ├── features/
│   │   ├── alarms/
│   │   ├── missions/
│   │   └── progress/
│   ├── lib/
│   │   ├── utils.ts
│   │   └── constants.ts
│   └── types/
│       └── index.ts
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.ts
├── README.md
└── PROJECT_STRUCTURE.md
```

## Directory responsibilities

- `public/`: static assets.
- `src/app/`: application routes, layouts, and global styles.
- `src/components/`: reusable interface components.
- `src/features/`: feature-specific logic for alarms, missions, and progress.
- `src/lib/`: shared utilities and constants.
- `src/types/`: shared TypeScript definitions.

This is an initial architecture plan. Add directories as implementation requires them; avoid creating unused scaffolding.