-- Public visitor counter (footer): unique visitors, page views, today and online now.
-- Visitors are anonymous: a random UUID made in the browser, no IP, no personal data.

-- ─── Tables ────────────────────────────────────────────────────────────────
create table public.site_visitors (
  id         uuid primary key,
  first_seen timestamptz not null default now(),
  last_seen  timestamptz not null default now()
);

-- "Today" and "online now" both filter on last_seen.
create index site_visitors_last_seen_idx on public.site_visitors (last_seen);

create table public.site_counters (
  name  text primary key,
  value bigint not null default 0
);

insert into public.site_counters (name, value) values ('views', 0);

alter table public.site_visitors enable row level security;
alter table public.site_counters enable row level security;
-- No policies: like component_stats, only the server (secret key) reads and writes, via the functions below.

-- ─── Functions ─────────────────────────────────────────────────────────────
-- One call per page view: remember the visitor, bump the view counter.
-- ponytail: a single counter row takes a row lock per view. Fine for thousands of views a second;
-- beyond that, count views per minute in a small buffer table and roll them up on a schedule.
create function public.track_visit(p_visitor uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.site_visitors as v (id) values (p_visitor)
  on conflict (id) do update set last_seen = now();

  update public.site_counters set value = value + 1 where name = 'views';
$$;

create function public.get_site_stats()
returns table (visitors bigint, views bigint, today bigint, online bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select count(*) from public.site_visitors),
    (select value from public.site_counters where name = 'views'),
    (select count(*) from public.site_visitors where last_seen >= date_trunc('day', now())),
    (select count(*) from public.site_visitors where last_seen >= now() - interval '5 minutes');
$$;

revoke execute on function public.track_visit(uuid) from public, anon, authenticated;
revoke execute on function public.get_site_stats() from public, anon, authenticated;
grant execute on function public.track_visit(uuid) to service_role;
grant execute on function public.get_site_stats() to service_role;
