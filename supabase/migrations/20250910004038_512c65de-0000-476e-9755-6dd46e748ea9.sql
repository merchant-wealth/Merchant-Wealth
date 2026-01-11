-- Reset existing mutual_funds screener config and insert required fields
BEGIN;

DELETE FROM public.screener_config WHERE config_type = 'mutual_funds';

-- Insert mutual_funds screener configuration
INSERT INTO public.screener_config (
  config_type,
  field_name,
  display_name,
  field_type,
  is_visible,
  is_sortable,
  is_filterable,
  filter_type,
  filter_options,
  display_order
) VALUES
  ('mutual_funds','scheme_code','Scheme Code','text',true,true,true,'search',NULL,1),
  ('mutual_funds','scheme_name','Scheme Name','text',true,true,true,'search',NULL,2),
  ('mutual_funds','amc','AMC','text',true,true,true,'select',NULL,3),
  ('mutual_funds','nav','NAV','number',true,true,false,NULL,NULL,4),
  ('mutual_funds','nav_date','NAV Date','date',true,true,false,'date',NULL,5),
  ('mutual_funds','category','Category','text',true,true,true,'select',NULL,6),
  ('mutual_funds','sub_category','Sub-Category','text',true,true,true,'select',NULL,7),
  ('mutual_funds','aum','AUM','number',true,true,true,'range',jsonb_build_object('min', 0, 'max', 100000),8),
  ('mutual_funds','expense_ratio','Expense Ratio','number',true,true,true,'range',jsonb_build_object('min', 0, 'max', 3),9),
  ('mutual_funds','risk_level','Risk Level','text',true,true,true,'select',NULL,10),
  ('mutual_funds','returns_1y','Returns (1Y)','number',true,true,true,'range',jsonb_build_object('min', -100, 'max', 100),11),
  ('mutual_funds','returns_3y','Returns (3Y)','number',true,true,true,'range',jsonb_build_object('min', -100, 'max', 100),12),
  ('mutual_funds','returns_5y','Returns (5Y)','number',true,true,true,'range',jsonb_build_object('min', -100, 'max', 100),13);

COMMIT;