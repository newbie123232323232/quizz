-- Chạy nếu bảng answers đã có constraint slot < 5

alter table answers drop constraint if exists answers_slot_check;
alter table answers add constraint answers_slot_check check (slot >= 0 and slot < 30);
