-- Splitwise-style activity log for split groups. Run once in the Supabase SQL editor (take a backup first).
-- Safe to re-run: backfill ids are deterministic and inserts use ON CONFLICT DO NOTHING.
--
-- The ledger tables already render every expense and payment into the feed, so the log only stores
-- what they can't show on their own: members added/removed/updated, group created/renamed,
-- expenses edited/deleted, payments removed. Going forward src/lib/split/service.ts writes one row
-- per such change (best-effort: the app keeps working if this table does not exist yet).

create table if not exists split_activity (
  id text primary key,
  group_id text not null references split_groups(id) on delete cascade,
  kind text not null,          -- group_created | group_updated | member_added | member_removed | member_updated | expense_edited | expense_deleted | settlement_deleted
  actor text,                  -- member id who made the change, when known
  payload jsonb not null default '{}'::jsonb,  -- { text, emoji, actorName, people: [memberId], amount? } — display-ready snapshot
  created_at timestamptz not null default now()
);
create index if not exists split_activity_group_idx on split_activity (group_id, created_at desc);

-- ---------- backfill ----------

-- Group creation, credited to the owner seat where there is one.
insert into split_activity (id, group_id, kind, actor, payload, created_at)
select 'bf_gc_' || g.id, g.id, 'group_created', o.id,
       jsonb_build_object('text', 'created this group', 'emoji', '🎉',
                          'actorName', coalesce(o.name, 'Someone'), 'people', '[]'::jsonb),
       g.created_at
from split_groups g
left join lateral (
  select id, name from split_members where group_id = g.id and is_owner order by created_at limit 1
) o on true
on conflict (id) do nothing;

-- Members added after the group itself was created (seats made at creation are part of it).
insert into split_activity (id, group_id, kind, actor, payload, created_at)
select 'bf_ma_' || m.id, m.group_id, 'member_added', o.id,
       jsonb_build_object('text', 'added ' || m.name || ' to the group', 'emoji', '👋',
                          'actorName', coalesce(o.name, 'Someone'), 'people', jsonb_build_array(m.id)),
       m.created_at
from split_members m
join split_groups g on g.id = m.group_id
left join lateral (
  select id, name from split_members where group_id = g.id and is_owner order by created_at limit 1
) o on true
where m.created_at > g.created_at
on conflict (id) do nothing;

-- Members removed (soft-removes keep the row, so removed_at is the event time).
insert into split_activity (id, group_id, kind, actor, payload, created_at)
select 'bf_mr_' || m.id, m.group_id, 'member_removed', o.id,
       jsonb_build_object('text', 'removed ' || m.name || ' from the group', 'emoji', '🚪',
                          'actorName', coalesce(o.name, 'Someone'), 'people', jsonb_build_array(m.id)),
       m.removed_at
from split_members m
join split_groups g on g.id = m.group_id
left join lateral (
  select id, name from split_members where group_id = g.id and is_owner order by created_at limit 1
) o on true
where m.removed_at is not null
on conflict (id) do nothing;

-- Expenses edited since creation. Best-effort: the row doesn't say who edited it, so it reads
-- "Someone edited …" until the app logs real edits from now on.
insert into split_activity (id, group_id, kind, actor, payload, created_at)
select 'bf_ee_' || e.id, e.group_id, 'expense_edited', e.created_by,
       jsonb_build_object('text', 'edited "' || e.description || '"', 'emoji', coalesce(e.emoji, '🧾'),
                          'actorName', 'Someone', 'people', jsonb_build_array(e.paid_by), 'amount', e.amount),
       e.updated_at
from split_expenses e
where e.updated_at > e.created_at
on conflict (id) do nothing;

-- ---------- lockdown ----------

-- Only the server (service role, which bypasses RLS) touches this table — same pattern as the rest.
alter table split_activity enable row level security;