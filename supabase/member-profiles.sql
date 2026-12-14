-- Shared schema only: keep personal emails and measurements out of GitHub.
alter table public.dashboard_allowed_emails
  add column if not exists training_profile jsonb not null default '{}'::jsonb;

create or replace function public.my_training_profile()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select allowed.training_profile || jsonb_build_object('role', allowed.role)
  from public.dashboard_allowed_emails as allowed
  where lower(allowed.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  limit 1;
$$;
revoke all on function public.my_training_profile() from public;
grant execute on function public.my_training_profile() to authenticated;

-- Add members privately in SQL Editor with role='member' and profile keys:
-- name, plan='beginner-machines', body_weight_kg, height_cm, target_weight_kg.
-- Never put a real member's email or profile in the website source.
