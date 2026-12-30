-- Chama a função "lembrar" no começo de cada hora. A função só avisa quem está na hora e ainda não leu.
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;
select cron.schedule('verbum-lembrar', '0 * * * *', $$
  select net.http_post(url := 'https://bvtwlptkzfpipnpddiun.supabase.co/functions/v1/lembrar', body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-verbum', (select decrypted_secret from vault.decrypted_secrets where name = 'verbum_lembrar')), timeout_milliseconds := 30000)
$$);
select cron.schedule('verbum-limpar-historico', '30 6 * * 0', $$ delete from cron.job_run_details where end_time < now() - interval '7 days' $$);
