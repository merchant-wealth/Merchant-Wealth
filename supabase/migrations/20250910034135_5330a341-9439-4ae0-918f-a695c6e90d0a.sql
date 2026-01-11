-- Enable extensions for scheduled tasks
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create function to schedule mutual fund sync
CREATE OR REPLACE FUNCTION public.setup_mutual_fund_cron()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Remove existing job if it exists
  PERFORM cron.unschedule('daily-mutual-fund-sync');
  
  -- Schedule daily mutual fund data sync at 8 PM IST (14:30 UTC)
  PERFORM cron.schedule(
    'daily-mutual-fund-sync',
    '30 14 * * *',
    $cron$
    SELECT net.http_post(
      url := 'https://bemmzubnyxymrkusyddh.supabase.co/functions/v1/sync-mutual-funds',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJlbW16dWJueXh5bXJrdXN5ZGRoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMjI3NTgsImV4cCI6MjA2OTg5ODc1OH0.Qmomsi-oN19wlCWJDPLEIJUxTMqZ8igIh2TeBynWk-c"}'::jsonb,
      body := '{"scheduled": true}'::jsonb
    );
    $cron$
  );
END;
$$;