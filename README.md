# DocuAI

Modern AI document SaaS platform built with Next.js, TypeScript, SQLite, DOCX/PDF export, secure cookie authentication and configurable AI/billing integrations.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Features

- User registration, login and logout
- Dashboard and document history
- Document creation and editing
- Real DOCX and PDF downloads
- Three plans: FREE, STANDARD and PRO
- Uzbek, Russian and English interface support
- SQLite-backed user and document storage
- Admin dashboard with real usage statistics
- OpenAI integration when `OPENAI_API_KEY` is configured
- Stripe Checkout integration when Stripe environment variables are configured

AI generation and payment checkout clearly return an unavailable status until their providers are configured. No fake AI or payment success is simulated.

## Production

Set `AUTH_SECRET`, `DATABASE_PATH`, `OPENAI_API_KEY`, `OPENAI_MODEL` and Stripe variables.

```bash
npm run build
npm start
```

For managed hosting, use a persistent volume for the SQLite database or replace `src/lib/db.ts` with a managed database provider.
