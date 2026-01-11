-- Add triggers to mutual_funds table for data normalization and timestamp updates

-- Create trigger for normalizing mutual funds columns (maps CSV synonyms to canonical fields)
CREATE TRIGGER normalize_mutual_funds_before_insert_update
  BEFORE INSERT OR UPDATE ON public.mutual_funds
  FOR EACH ROW
  EXECUTE FUNCTION public.normalize_mutual_funds_columns();

-- Create trigger for updating timestamps
CREATE TRIGGER update_mutual_funds_timestamp
  BEFORE UPDATE ON public.mutual_funds
  FOR EACH ROW
  EXECUTE FUNCTION public.update_mutual_funds_updated_at();