-- Chạy nếu bảng rooms đã tạo từ trước (chưa có cột audio_storage_path)

alter table rooms
  add column if not exists audio_storage_path text;
