-- 0001_init_schema.sql
-- PRD §5.4 데이터 모델 기준 초기 스키마.
-- 전 테이블: user_id = auth.uid() RLS 정책 적용, recorded_at(입력 시각)/occurred_at(발생 시각) 분리 원칙.
-- 이 파일은 Supabase 대시보드 SQL 에디터에서 직접 실행한다 (README 참고).

-- ============================================================
-- symptom_episode: 증상 기록 (F1, F2)
-- ============================================================
create table if not exists public.symptom_episode (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body_part text not null,
  symptom_type text not null,
  severity smallint not null check (severity between 1 and 5),
  started_at date not null default current_date,
  ended_at date,
  notes text,
  recorded_at timestamptz not null default now()
);

alter table public.symptom_episode enable row level security;

create policy "symptom_episode_owner" on public.symptom_episode
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index if not exists symptom_episode_user_id_idx on public.symptom_episode (user_id);
create index if not exists symptom_episode_started_at_idx on public.symptom_episode (started_at);

-- ============================================================
-- medication: 복용약 / 외용제 / 영양제 (F3, F4)
-- ============================================================
create table if not exists public.medication (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  category text not null check (category in ('oral', 'topical', 'supplement')),
  applied_body_part text,
  steroid_flag boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.medication enable row level security;

create policy "medication_owner" on public.medication
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index if not exists medication_user_id_idx on public.medication (user_id);

-- ============================================================
-- dose_log: 복용/도포 완료 기록 (F5)
-- ============================================================
create table if not exists public.dose_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  medication_id uuid not null references public.medication (id) on delete cascade,
  occurred_at timestamptz not null default now(),
  completed boolean not null default true,
  recorded_at timestamptz not null default now()
);

alter table public.dose_log enable row level security;

create policy "dose_log_owner" on public.dose_log
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index if not exists dose_log_user_id_idx on public.dose_log (user_id);
create index if not exists dose_log_medication_id_idx on public.dose_log (medication_id);

-- ============================================================
-- sleep_log: 수면 기록 (F6)
-- ============================================================
create table if not exists public.sleep_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  sleep_date date not null default current_date,
  bedtime timestamptz,
  wake_time timestamptz,
  recorded_at timestamptz not null default now()
);

alter table public.sleep_log enable row level security;

create policy "sleep_log_owner" on public.sleep_log
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index if not exists sleep_log_user_id_idx on public.sleep_log (user_id);
create unique index if not exists sleep_log_user_date_idx on public.sleep_log (user_id, sleep_date);

-- ============================================================
-- mood_log: 기분/스트레스/일기 (F7)
-- ============================================================
create table if not exists public.mood_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mood_date date not null default current_date,
  mood_score smallint not null check (mood_score between 1 and 5),
  stress boolean not null default false,
  memo text,
  recorded_at timestamptz not null default now()
);

alter table public.mood_log enable row level security;

create policy "mood_log_owner" on public.mood_log
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index if not exists mood_log_user_id_idx on public.mood_log (user_id);
create unique index if not exists mood_log_user_date_idx on public.mood_log (user_id, mood_date);

-- ============================================================
-- meal_log: 음식 사진 + 태그 (F9)
-- ============================================================
create table if not exists public.meal_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  photo_path text,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  tags text[] not null default '{}',
  occurred_at timestamptz not null default now(),
  recorded_at timestamptz not null default now()
);

alter table public.meal_log enable row level security;

create policy "meal_log_owner" on public.meal_log
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index if not exists meal_log_user_id_idx on public.meal_log (user_id);

-- ============================================================
-- weather_snapshot: 날씨 자동 수집 (F8)
-- source_table/source_id로 특정 기록(symptom_episode 등)에 느슨하게 연결.
-- 여러 테이블을 대상으로 하므로 강한 FK 대신 참조 컬럼만 둔다.
-- ============================================================
create table if not exists public.weather_snapshot (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  source_table text,
  source_id uuid,
  occurred_at timestamptz not null default now(),
  temperature numeric,
  humidity numeric,
  pressure numeric,
  pm25 numeric,
  recorded_at timestamptz not null default now()
);

alter table public.weather_snapshot enable row level security;

create policy "weather_snapshot_owner" on public.weather_snapshot
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index if not exists weather_snapshot_user_id_idx on public.weather_snapshot (user_id);
create index if not exists weather_snapshot_source_idx on public.weather_snapshot (source_table, source_id);

-- ============================================================
-- reminder: 복약/수면 알림 (F5, F6)
-- ============================================================
create table if not exists public.reminder (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  target_type text not null check (target_type in ('medication', 'sleep')),
  target_id uuid,
  reminder_time time not null,
  repeat_days smallint[] not null default '{0,1,2,3,4,5,6}',
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.reminder enable row level security;

create policy "reminder_owner" on public.reminder
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index if not exists reminder_user_id_idx on public.reminder (user_id);

-- ============================================================
-- cycle_log: 생리주기 기록 (OQ-2, MVP 데이터 모델에 포함 확정)
-- ============================================================
create table if not exists public.cycle_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  start_date date not null,
  end_date date,
  flow_intensity smallint check (flow_intensity between 1 and 5),
  symptoms text[] not null default '{}',
  memo text,
  recorded_at timestamptz not null default now()
);

alter table public.cycle_log enable row level security;

create policy "cycle_log_owner" on public.cycle_log
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index if not exists cycle_log_user_id_idx on public.cycle_log (user_id);
create index if not exists cycle_log_start_date_idx on public.cycle_log (start_date);
