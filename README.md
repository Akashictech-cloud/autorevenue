# 🚀 AutoRevenue Hub - Automated Money-Making Platform

**Build multiple automated income streams that work 24/7**

AutoRevenue Hub is a comprehensive platform designed to generate income through content monetization, SaaS tools, affiliate marketing, and data APIs. Revenue projections are illustrative only and are not guaranteed.

## Key features

- AI content and SEO workflows
- SaaS tools, including a URL shortener
- Affiliate marketing workflows
- Data API services
- Analytics dashboard
- Stripe-ready payments

## Tech stack

- Next.js 15 and React 19
- Tailwind CSS
- Supabase (PostgreSQL)
- Stripe
- Vercel

## Quick start

```bash
npm install
cp .env.example .env.local
# Add the required values to .env.local
npm run dev
```

Open `http://localhost:3000`.

## Administrator API settings

The administrator-only settings area is available at `/admin/login`. Configure the administrator credentials, session signing key, AES-256 encryption key, and Supabase service-role connection using the environment variables in `.env.example`. Run the SQL migration in `supabase/migrations/202612260001_admin_integrations.sql` before saving API credentials. Full deployment instructions and security notes are in [DEPLOYMENT.md](DEPLOYMENT.md).

API credentials are encrypted server-side before they are stored. Never commit real credentials or `.env.local` to GitHub.

**Note:** Saving a provider key securely stores it; it does not automatically activate every revenue feature. Individual services still need their own integration logic. The current content-generation endpoint is a demo until connected to an AI provider.
