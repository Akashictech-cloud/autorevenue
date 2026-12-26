# AutoRevenue Hub — deployment and administrator setup

## Deploy

1. Push this project to GitHub and import the repository into Vercel.
2. Set the environment variables below in Vercel (Project → Settings → Environment Variables).
3. Run the SQL migration in the Supabase SQL Editor:
   `supabase/migrations/202612260001_admin_integrations.sql`
4. Redeploy after setting environment variables.

## Administrator access

The API integrations area is private and is available at `/admin/login`. Only the configured administrator email and password can create a session. Set `ADMIN_EMAIL` to `slc.akashic@gmail.com`. The password is not stored in the database or repository; choose it and set it as a Vercel environment variable.

Required server environment variables:

| Variable | Purpose |
| --- | --- |
| `ADMIN_EMAIL` | The only allowed administrator email address |
| `ADMIN_PASSWORD` | Strong administrator password |
| `ADMIN_SESSION_SECRET` | HMAC signing key for 12-hour HttpOnly sessions (at least 32 characters) |
| `ADMIN_ENCRYPTION_KEY` | Base64-encoded 32-byte AES-256-GCM encryption key |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service role key |

Generate secrets locally:

```bash
openssl rand -base64 48  # ADMIN_SESSION_SECRET (use the output as the value)
openssl rand -base64 32  # ADMIN_ENCRYPTION_KEY
```

For `ADMIN_SESSION_SECRET`, any long random value of at least 32 characters is accepted. For `ADMIN_ENCRYPTION_KEY`, the decoded value must be exactly 32 bytes. Do not prefix any of these variables with `NEXT_PUBLIC_`.

## Managing API keys

After deployment, sign in at `/admin/login`, then open `/admin/settings`. Supported credentials include OpenAI, Stripe, Amazon Associates, Google AdSense, Google Analytics, and a weather data provider. Values are encrypted with AES-256-GCM before being stored in the `admin_integrations` table. The browser receives only configured status and the last four characters; it cannot read stored secrets back.

The table has Row Level Security enabled and no policies for `anon` or `authenticated`. Only server-side routes using the Supabase service role can access it. Keep `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_SESSION_SECRET`, `ADMIN_ENCRYPTION_KEY`, and all provider keys private. Never commit `.env.local` or production credentials. `.env.example` contains placeholders only.

**Important:** Saving a provider key securely stores it. It does not automatically activate every product feature; individual services must be connected to the stored key in their respective server-side feature implementation. The current content generation endpoint remains a demo generator until an AI provider integration is added.

## Local development

```bash
npm install
cp .env.example .env.local
# Fill in the values, run the Supabase migration, then:
npm run dev
```

Open `http://localhost:3000` for the application and `http://localhost:3000/admin/login` for administrator sign-in.
