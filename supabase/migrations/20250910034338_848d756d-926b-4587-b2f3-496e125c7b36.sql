-- Setup manual cron job for mutual fund sync
SELECT cron.schedule(
  'daily-mutual-fund-sync',
  '30 14 * * *',
  $$
  SELECT net.http_post(
    url := 'https://bemmzubnyxymrkusyddh.supabase.co/functions/v1/sync-mutual-funds',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJlbW16dWJueXh5bXJrdXN5ZGRoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMjI3NTgsImV4cCI6MjA2OTg5ODc1OH0.Qmomsi-oN19wlCWJDPLEIJUxTMqZ8igIh2TeBynWk-c"}'::jsonb,
    body := '{"scheduled": true}'::jsonb
  );
  $$
);