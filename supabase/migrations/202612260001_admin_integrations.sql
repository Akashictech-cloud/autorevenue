create table if not exists public.admin_integrations (
  key text primary key,
  encrypted_value text not null,
  updated_at timestamptz not null default now()
);

alter table public.admin_integrations enable row level security;

-- No client-facing policies are created. Access is restricted to the server-side
-- Supabase service role used by the authenticated admin API routes.
revoke all on table public.admin_integrations from anon, authenticated;
grant all on table public.admin_integrations to service_role;
