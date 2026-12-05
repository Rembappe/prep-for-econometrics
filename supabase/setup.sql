-- Prep For Tests 掲示板のテーブル
-- Supabase の「SQL Editor」にこのファイルの中身を貼り付けて「Run」を1回押す。

create table if not exists posts (
  id          bigint generated always as identity primary key,
  board       text        not null,             -- 'general'（全体）や 'econometrics-vol1'（各巻）
  parent_id   bigint      references posts(id) on delete cascade,  -- 返信なら親の投稿のid
  nickname    text        not null,
  body        text        not null,
  created_at  timestamptz not null default now(),
  hidden      boolean     not null default false,  -- true にすると表示されなくなる（削除と同じ）
  report_count integer    not null default 0,
  ip_hash     text        not null              -- 連続投稿の制限用。元のIPは保存しない
);
create index if not exists posts_board_created on posts (board, created_at desc);
create index if not exists posts_ip_created on posts (ip_hash, created_at desc);

create table if not exists reports (
  post_id    bigint references posts(id) on delete cascade,
  ip_hash    text not null,
  created_at timestamptz not null default now(),
  primary key (post_id, ip_hash)               -- 同じ人が同じ投稿を何度も通報しても1回と数える
);

-- サイトの外から直接読み書きされないよう、行レベルのセキュリティを有効にする
-- （サイトのサーバー側プログラムだけが service_role の鍵で読み書きする）
alter table posts   enable row level security;
alter table reports enable row level security;

-- 通報を記録し、3人以上が通報した投稿は自動で非表示にする
create or replace function report_post(pid bigint, iph text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare n integer;
begin
  insert into reports (post_id, ip_hash) values (pid, iph) on conflict do nothing;
  select count(*) into n from reports where post_id = pid;
  update posts set report_count = n, hidden = hidden or n >= 3 where id = pid;
end;
$$;
revoke all on function report_post(bigint, text) from public, anon, authenticated;

-- サイトのサーバー側プログラム（service_role）に表を読み書きする権限を付ける
-- （新しい Supabase では SQL で作った表に自動で付かないことがある）
grant usage on schema public to service_role;
grant select, insert, update, delete on public.posts, public.reports to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.report_post(bigint, text) to service_role;
