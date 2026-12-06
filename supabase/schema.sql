-- À exécuter une fois dans Supabase : SQL Editor → New query → coller → Run
create table if not exists public.push_subscriptions (
  endpoint    text primary key,
  p256dh      text not null,
  auth        text not null,
  lang        text not null default 'mg' check (lang in ('fr', 'mg', 'both')),
  created_at  timestamptz not null default now()
);

-- Seul le serveur (clé service_role) accède à la table ; aucun accès public.
alter table public.push_subscriptions enable row level security;
