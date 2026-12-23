# DocuAI

Next.js / TypeScript document application with SQLite-backed accounts and documents, email verification, password recovery, revocable cookie sessions, AI generation, and DOCX/PDF export.

## Local setup

Requires Node.js 22+ and npm.

```bash
npm ci
cp .env.example .env.local
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Copy the generated secret into `AUTH_SECRET` in **.env.local** (never commit the secret or database). On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

```bash
npm run dev
```

Open http://localhost:3000. With the example development configuration, account emails are written locally in `data/auth-mail/` as JSON files with a link. Open the link in your browser to verify or reset your password. This is a local development outbox, not actual email delivery, and cannot be used in production. Keep the outbox private and delete test messages after use.

## Authentication

- Register with name, email and a new password of at least 12 characters (maximum 72 UTF-8 bytes, a bcrypt limit).
- Confirm the email by opening the one-time link and entering the account password. Sign in after confirmation.
- Existing accounts keep their documents and passwords during SQLite migration, but must confirm their email or use password recovery before signing in. All old JWTs are rejected; sign in again after upgrading.
- Login compares bcrypt hashes. The browser receives a random, opaque 7-day session cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production). SQLite stores only a keyed digest of the session token. A server-side lookup checks the session, its expiry and the user's verified account.
- Logout revokes that session on the server. Password reset revokes all sessions for the account.
- Verification links expire after one hour and reset links after 15 minutes. Only digests are stored; successful use consumes the link. Password-reset responses are generic.
- Auth requests have persistent per-identity and per-source rate limits and bounded JSON request bodies. Mutating API routes reject foreign browser origins.
- Document operations always scope access to the authenticated user.

### Routes

| Method | Route | Action |
|---|---|---|
| POST | `/api/auth/register` | Register pending account and request confirmation |
| POST | `/api/auth/verify` | Confirm email using token and password |
| POST | `/api/auth/resend` | Request another verification link |
| POST | `/api/auth/login` | Authenticate and issue cookie |
| POST | `/api/auth/logout` | Revoke current cookie/session |
| POST | `/api/auth/forgot` | Request reset link |
| POST | `/api/auth/reset` | Consume reset link and set new password |

## Checks

```bash
npm run build
npm run test:auth
```

The integration test starts a local Next.js server with an isolated temporary SQLite database and local-only email outbox. It verifies migration, registration, email confirmation, login, data isolation, cross-origin rejection, logout/session invalidation, password reset, token expiry and rate limiting. It never sends real emails or uses the production database.

## Production deployment

Set these environment variables through your hosting provider (not in GitHub source code):

- `AUTH_SECRET`: unique random secret of at least 32 bytes. Keep it stable across restarts and replicas; rotating it invalidates all sessions and pending email links.
- `APP_URL`: canonical public HTTPS origin, e.g. `https://your-domain.example`.
- `DATABASE_PATH`: SQLite database on a persistent volume. Back up the database before an upgrade; do not share SQLite between independent serverless instances.
- `RESEND_API_KEY`, `AUTH_EMAIL_FROM`: real Resend credentials and an authorized sender address. Production refuses file-based email delivery; mail actions cannot succeed without provider setup.
- Optional `AUTH_TRUSTED_IP_HEADER`: configure **only** if a trusted reverse proxy strips/replaces client-supplied values for that header. Otherwise leave unset; a conservative shared source limit applies.
- Optional `OPENAI_API_KEY`, `OPENAI_MODEL`: real AI provider integration. Without a key the AI route reports service unavailable.

```bash
npm ci
npm run build
npm start
```

Use HTTPS, restrict access to the database and secrets, and verify real email delivery and account lifecycle on the production domain before public launch. GitHub itself is source hosting, not the running Next.js application. Stripe dependencies and billing tables are present, but this version does not provide a complete checkout or admin dashboard.
