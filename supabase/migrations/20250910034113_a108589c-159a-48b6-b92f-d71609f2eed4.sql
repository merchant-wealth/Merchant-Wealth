-- Enable pg_cron extension for scheduled jobs
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Enable pg_net extension for HTTP requests  
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create or replace function to fetch and update mutual fund data
CREATE OR REPLACE FUNCTION public.schedule_mutual_fund_sync()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Schedule daily mutual fund data sync at 8 PM IST (14:30 UTC)
  PERFORM cron.schedule(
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
END;
$$;