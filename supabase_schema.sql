-- プロフィール
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz default now()
);
alter table profiles enable row level security;
create policy "profiles: public read" on profiles for select using (true);
create policy "profiles: own update" on profiles for update using (auth.uid() = id);
create policy "profiles: own insert" on profiles for insert with check (auth.uid() = id);

-- プロフィール自動作成
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, username, display_name)
  values (new.id, split_part(new.email, '@', 1), split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- コミュニティ
create table communities (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  is_private boolean default false,
  owner_id uuid references profiles(id) on delete cascade,
  member_count int default 0,
  created_at timestamptz default now()
);
alter table communities enable row level security;
create policy "communities: public read" on communities for select using (true);
create policy "communities: auth insert" on communities for insert with check (auth.uid() is not null);
create policy "communities: owner update" on communities for update using (auth.uid() = owner_id);

-- コミュニティメンバー
create table community_members (
  community_id uuid references communities(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text default 'member',
  status text default 'approved',
  joined_at timestamptz default now(),
  primary key (community_id, user_id)
);
alter table community_members enable row level security;
create policy "members: public read" on community_members for select using (true);
create policy "members: auth insert" on community_members for insert with check (auth.uid() = user_id);
create policy "members: own delete" on community_members for delete using (auth.uid() = user_id);

-- レース
create table races (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  grade text,
  race_date date,
  venue text,
  created_at timestamptz default now()
);
alter table races enable row level security;
create policy "races: public read" on races for select using (true);

-- 馬
create table horses (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  created_at timestamptz default now()
);
alter table horses enable row level security;
create policy "horses: public read" on horses for select using (true);

-- 騎手
create table jockeys (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  created_at timestamptz default now()
);
alter table jockeys enable row level security;
create policy "jockeys: public read" on jockeys for select using (true);

-- スレッド
create table threads (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  body text,
  author_id uuid references profiles(id) on delete cascade,
  community_id uuid references communities(id) on delete set null,
  race_id uuid references races(id) on delete set null,
  horse_id uuid references horses(id) on delete set null,
  jockey_id uuid references jockeys(id) on delete set null,
  post_count int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table threads enable row level security;
create policy "threads: public read" on threads for select using (true);
create policy "threads: auth insert" on threads for insert with check (auth.uid() is not null);
create policy "threads: own update" on threads for update using (auth.uid() = author_id);

-- 投稿（返信）
create table posts (
  id uuid default gen_random_uuid() primary key,
  thread_id uuid references threads(id) on delete cascade,
  author_id uuid references profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);
alter table posts enable row level security;
create policy "posts: public read" on posts for select using (true);
create policy "posts: auth insert" on posts for insert with check (auth.uid() is not null);
create policy "posts: own update" on posts for update using (auth.uid() = author_id);
create policy "posts: own delete" on posts for delete using (auth.uid() = author_id);

-- 予想
create table predictions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  race_id uuid references races(id) on delete cascade,
  horse_id uuid references horses(id) on delete cascade,
  bet_type text,
  note text,
  is_correct boolean,
  created_at timestamptz default now()
);
alter table predictions enable row level security;
create policy "predictions: public read" on predictions for select using (true);
create policy "predictions: auth insert" on predictions for insert with check (auth.uid() = user_id);
create policy "predictions: own update" on predictions for update using (auth.uid() = user_id);

-- 投稿数カウント更新
create or replace function update_thread_post_count()
returns trigger as $$
begin
  update threads set post_count = post_count + 1, updated_at = now()
  where id = new.thread_id;
  return new;
end;
$$ language plpgsql security definer;
create trigger on_post_created
  after insert on posts
  for each row execute procedure update_thread_post_count();

-- サンプルレース
insert into races (name, grade, race_date, venue) values
  ('日本ダービー', 'G1', '2026-06-01', '東京'),
  ('宝塚記念', 'G1', '2026-06-22', '阪神'),
  ('安田記念', 'G1', '2026-06-08', '東京');
