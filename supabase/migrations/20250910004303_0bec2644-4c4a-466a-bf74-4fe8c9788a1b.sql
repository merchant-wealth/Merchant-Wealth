-- Add optional CSV columns to mutual_funds and normalize synonyms into canonical fields
BEGIN;

-- 1) Add new columns if they don't exist
ALTER TABLE public.mutual_funds
  ADD COLUMN IF NOT EXISTS min_sip numeric,
  ADD COLUMN IF NOT EXISTS min_lumpsum numeric,
  ADD COLUMN IF NOT EXISTS fund_size_cr numeric,
  ADD COLUMN IF NOT EXISTS fund_age_yr numeric,
  ADD COLUMN IF NOT EXISTS fund_manager text,
  ADD COLUMN IF NOT EXISTS sortino numeric,
  ADD COLUMN IF NOT EXISTS alpha numeric,
  ADD COLUMN IF NOT EXISTS sd numeric,
  ADD COLUMN IF NOT EXISTS beta numeric,
  ADD COLUMN IF NOT EXISTS sharpe numeric,
  ADD COLUMN IF NOT EXISTS amc_name text,
  ADD COLUMN IF NOT EXISTS rating text,
  ADD COLUMN IF NOT EXISTS returns_1yr numeric,
  ADD COLUMN IF NOT EXISTS returns_3yr numeric,
  ADD COLUMN IF NOT EXISTS returns_5yr numeric;

-- 2) Create/replace a normalization function to map CSV synonyms into canonical columns
CREATE OR REPLACE FUNCTION public.normalize_mutual_funds_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Map synonyms to canonical on insert/update
  IF NEW.amc IS NULL AND NEW.amc_name IS NOT NULL THEN
    NEW.amc := NEW.amc_name;
  END IF;

  IF NEW.aum IS NULL AND NEW.fund_size_cr IS NOT NULL THEN
    NEW.aum := NEW.fund_size_cr;
  END IF;

  IF NEW.returns_1y IS NULL AND NEW.returns_1yr IS NOT NULL THEN
    NEW.returns_1y := NEW.returns_1yr;
  END IF;

  IF NEW.returns_3y IS NULL AND NEW.returns_3yr IS NOT NULL THEN
    NEW.returns_3y := NEW.returns_3yr;
  END IF;

  IF NEW.returns_5y IS NULL AND NEW.returns_5yr IS NOT NULL THEN
    NEW.returns_5y := NEW.returns_5yr;
  END IF;

  -- Optionally mirror canonical back to synonyms so exports include both
  IF NEW.amc_name IS NULL AND NEW.amc IS NOT NULL THEN
    NEW.amc_name := NEW.amc;
  END IF;

  IF NEW.fund_size_cr IS NULL AND NEW.aum IS NOT NULL THEN
    NEW.fund_size_cr := NEW.aum;
  END IF;

  IF NEW.returns_1yr IS NULL AND NEW.returns_1y IS NOT NULL THEN
    NEW.returns_1yr := NEW.returns_1y;
  END IF;

  IF NEW.returns_3yr IS NULL AND NEW.returns_3y IS NOT NULL THEN
    NEW.returns_3yr := NEW.returns_3y;
  END IF;

  IF NEW.returns_5yr IS NULL AND NEW.returns_5y IS NOT NULL THEN
    NEW.returns_5yr := NEW.returns_5y;
  END IF;

  RETURN NEW;
END;
$$;

-- 3) Attach trigger
DROP TRIGGER IF EXISTS trg_normalize_mutual_funds_columns ON public.mutual_funds;
CREATE TRIGGER trg_normalize_mutual_funds_columns
BEFORE INSERT OR UPDATE ON public.mutual_funds
FOR EACH ROW
EXECUTE FUNCTION public.normalize_mutual_funds_columns();

COMMIT;