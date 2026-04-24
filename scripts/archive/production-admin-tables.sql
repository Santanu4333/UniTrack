-- Additional tables for fully persistent admin features
-- Run this in Supabase SQL Editor after your base schema.

create table if not exists notifications (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  content text not null,
  type text check (type in ('announcement', 'alert', 'reminder', 'info', 'credentials')) not null,
  recipients text check (recipients in ('All Students', 'All Teachers', 'All Users', 'Specific Section')) not null,
  section_id uuid references sections(id) on delete set null,
  status text check (status in ('draft', 'sent', 'scheduled')) not null default 'sent',
  created_by uuid references users(id) on delete set null,
  scheduled_for timestamp with time zone,
  sent_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists admin_import_export_logs (
  id uuid default gen_random_uuid() primary key,
  action text check (action in ('import', 'export')) not null,
  entity_type text check (entity_type in ('students', 'teachers', 'attendance')) not null,
  file_name text,
  records_processed integer default 0 not null,
  records_succeeded integer default 0 not null,
  records_failed integer default 0 not null,
  details jsonb,
  created_by uuid references users(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table notifications enable row level security;
alter table admin_import_export_logs enable row level security;

drop policy if exists "Admins can manage notifications" on notifications;
create policy "Admins can manage notifications"
on notifications for all to authenticated
using (exists (select 1 from users where id = auth.uid() and role = 'admin'))
with check (exists (select 1 from users where id = auth.uid() and role = 'admin'));

drop policy if exists "Admins can manage import export logs" on admin_import_export_logs;
create policy "Admins can manage import export logs"
on admin_import_export_logs for all to authenticated
using (exists (select 1 from users where id = auth.uid() and role = 'admin'))
with check (exists (select 1 from users where id = auth.uid() and role = 'admin'));
