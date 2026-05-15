-- Chạy trong Supabase SQL Editor (sau schema.sql)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'quiz-audio',
  'quiz-audio',
  true,
  10485760,
  array['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/ogg', 'audio/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "quiz_audio_public_read"
on storage.objects for select
using (bucket_id = 'quiz-audio');
