-- Jalankan satu kali setelah pg_cron, pg_net, dan Vault tersedia di proyek Supabase.
-- Ganti kedua placeholder dengan nilai proyek Anda. Jangan simpan service_role key di sini.
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Simpan URL proyek dan secret khusus cron di Supabase Vault.
select vault.create_secret('https://YOUR-PROJECT-REF.supabase.co', 'shorof_supabase_url', 'Shorofland Supabase project URL');
select vault.create_secret('REPLACE-WITH-A-LONG-RANDOM-CRON-SECRET', 'shorof_cron_secret', 'Shorofland daily reminder trigger secret');

-- 17:00 WIB = 10:00 UTC. Cron mengirim pengingat hanya untuk siswa yang belum aktif hari itu.
select cron.schedule(
  'shorofland-daily-reminders',
  '0 10 * * *',
  $$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name='shorof_supabase_url' limit 1) || '/functions/v1/shorof-send-reminders',
      headers := jsonb_build_object(
        'Content-Type','application/json',
        'x-shorof-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='shorof_cron_secret' limit 1)
      ),
      body := '{}'::jsonb
    );
  $$
);
