-- 0002_meal_photos_storage.sql
-- F9 음식 사진용 비공개 Storage 버킷 + RLS. 0001과 동일하게 Supabase 대시보드 SQL 에디터에서 실행한다.
-- 업로드 경로는 클라이언트에서 `${auth.uid()}/${파일명}` 형태로 만들어야 아래 정책과 맞는다.

insert into storage.buckets (id, name, public)
values ('meal-photos', 'meal-photos', false)
on conflict (id) do nothing;

create policy "meal_photos_owner_select" on storage.objects
  for select using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "meal_photos_owner_insert" on storage.objects
  for insert with check (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "meal_photos_owner_delete" on storage.objects
  for delete using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text);
