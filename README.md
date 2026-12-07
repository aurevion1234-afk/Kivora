# Kivora

Kivora is a midnight-themed planning workspace built with Next.js and TypeScript.

## Features

- Planning dashboard, task lists, priorities, schedule and insights
- Responsive interface with local task persistence
- Email/password account creation and sign-in through Supabase Auth
- Server-side authentication endpoints with HTTP-only session cookies
- Password recovery email flow

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Add your Supabase project URL and anon/public key.
4. Start the app with `npm run dev`.

## Configure Supabase authentication

1. Create a Supabase project.
2. In Project Settings → API, copy the Project URL and anon/public key.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
4. In Authentication → Providers, enable Email.
5. In Authentication → URL Configuration, add your local and deployed Kivora URLs to the allowed redirect URLs.
6. Add the same two environment variables to the Kivora project in Vercel, for Production and Preview as required, then redeploy.

The anon key is designed for client-facing use. Kivora's API keeps session tokens in HTTP-only cookies. Never add a Supabase service-role key to the browser or commit real credentials.

## Authentication API

All endpoints are implemented in `src/app/api/auth/[action]/route.ts`:

- `POST /api/auth/signup` — create an email/password account
- `POST /api/auth/signin` — sign in
- `POST /api/auth/signout` — end the session
- `POST /api/auth/recover` — request a password recovery email
- `GET /api/auth/me` — verify the current session and refresh an expired access token

Supabase handles password hashing, account storage, email confirmation and recovery delivery. Kivora does not store raw passwords.

## Current prototype boundaries

Task data is still stored in the browser's LocalStorage. Authentication does not yet sync plans across devices. A future milestone will associate each user's plans with a database row protected by Supabase Row Level Security.
