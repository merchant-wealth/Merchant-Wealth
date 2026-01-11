-- Drop all stock-related tables
DROP TABLE IF EXISTS public.stock_performance CASCADE;
DROP TABLE IF EXISTS public.stocks CASCADE;

-- Drop existing mutual funds tables to recreate with new structure  
DROP TABLE IF EXISTS public.mutual_fund_performance CASCADE;
DROP TABLE IF EXISTS public.mutual_funds CASCADE;

-- Create new mutual_funds table with the requested structure
CREATE TABLE public.mutual_funds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scheme_code TEXT NOT NULL UNIQUE,
  scheme_name TEXT NOT NULL,
  amc TEXT NOT NULL, -- Fund House
  nav DECIMAL(15,4),
  nav_date DATE,
  category TEXT NOT NULL, -- Large Cap / Mid Cap / Small Cap / Hybrid / Other
  sub_category TEXT, -- Equity / Debt / Balanced / Thematic / Sectoral etc.
  aum DECIMAL(20,2), -- Assets Under Management in Crores
  expense_ratio DECIMAL(5,4),
  risk_level TEXT,
  returns_1y DECIMAL(8,4),
  returns_3y DECIMAL(8,4), 
  returns_5y DECIMAL(8,4),
  holdings JSONB, -- Top holdings data
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.mutual_funds ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Allow public read access to mutual funds" 
ON public.mutual_funds 
FOR SELECT 
USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_mutual_funds_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates  
CREATE TRIGGER update_mutual_funds_updated_at
BEFORE UPDATE ON public.mutual_funds
FOR EACH ROW
EXECUTE FUNCTION public.update_mutual_funds_updated_at();

-- Insert sample data with unique scheme codes
INSERT INTO public.mutual_funds (scheme_code, scheme_name, amc, nav, nav_date, category, sub_category, aum, expense_ratio, risk_level, returns_1y, returns_3y, returns_5y, holdings) VALUES
('120503', 'Axis Bluechip Fund - Direct Plan - Growth', 'Axis Mutual Fund', 75.42, '2024-01-15', 'Large Cap', 'Equity', 45234.50, 1.1800, 'Moderate', 22.40, 18.70, 16.20, '{"top_holdings": [{"name": "Reliance Industries", "percentage": 8.2}, {"name": "HDFC Bank", "percentage": 6.5}, {"name": "Infosys", "percentage": 5.8}, {"name": "TCS", "percentage": 5.2}, {"name": "ICICI Bank", "percentage": 4.1}]}'),
('120552', 'Mirae Asset Emerging Bluechip Fund - Direct Plan - Growth', 'Mirae Asset Mutual Fund', 89.65, '2024-01-15', 'Large & Mid Cap', 'Equity', 28567.30, 1.2500, 'Moderate to High', 28.10, 21.30, 19.80, '{"top_holdings": [{"name": "Asian Paints", "percentage": 7.8}, {"name": "Bajaj Finance", "percentage": 6.2}, {"name": "UltraTech Cement", "percentage": 5.9}, {"name": "Titan Company", "percentage": 5.1}, {"name": "Nestle India", "percentage": 4.7}]}'),
('125377', 'SBI Small Cap Fund - Direct Plan - Growth', 'SBI Mutual Fund', 156.78, '2024-01-15', 'Small Cap', 'Equity', 18234.80, 1.9500, 'High', 31.20, 25.60, 22.40, '{"top_holdings": [{"name": "Schaeffler India", "percentage": 4.2}, {"name": "Kalyan Jewellers", "percentage": 3.8}, {"name": "Zomato", "percentage": 3.5}, {"name": "Paytm", "percentage": 3.2}, {"name": "Delhivery", "percentage": 2.9}]}'),
('119655', 'ICICI Prudential Balanced Advantage Fund - Direct Plan - Growth', 'ICICI Prudential Mutual Fund', 67.89, '2024-01-15', 'Hybrid', 'Balanced', 32456.70, 1.6500, 'Low to Moderate', 16.30, 14.80, 13.20, '{"top_holdings": [{"name": "Reliance Industries", "percentage": 5.1}, {"name": "HDFC Bank", "percentage": 4.8}, {"name": "Government Securities", "percentage": 35.2}, {"name": "Corporate Bonds", "percentage": 25.4}, {"name": "TCS", "percentage": 3.9}]}'),
('119551', 'Parag Parikh Flexi Cap Fund - Direct Plan - Growth', 'Parag Parikh Mutual Fund', 84.32, '2024-01-15', 'Flexi Cap', 'Equity', 22145.60, 1.4200, 'Moderate', 24.50, 19.20, 17.80, '{"top_holdings": [{"name": "HDFC Bank", "percentage": 8.5}, {"name": "Infosys", "percentage": 7.2}, {"name": "Amazon Inc", "percentage": 6.8}, {"name": "Microsoft Corp", "percentage": 5.9}, {"name": "Alphabet Inc", "percentage": 4.3}]}'),
('118989', 'Kotak Emerging Equity Fund - Direct Plan - Growth', 'Kotak Mahindra Mutual Fund', 78.91, '2024-01-15', 'Mid Cap', 'Equity', 19876.40, 1.7800, 'Moderate to High', 26.80, 22.10, 20.50, '{"top_holdings": [{"name": "Bajaj Finance", "percentage": 6.7}, {"name": "Asian Paints", "percentage": 5.9}, {"name": "UltraTech Cement", "percentage": 5.4}, {"name": "Maruti Suzuki", "percentage": 4.8}, {"name": "Titan Company", "percentage": 4.5}]}'),
('106125', 'DSP Mid Cap Fund - Direct Plan - Growth', 'DSP Mutual Fund', 92.67, '2024-01-15', 'Mid Cap', 'Equity', 15789.20, 1.9200, 'Moderate to High', 29.40, 23.70, 21.60, '{"top_holdings": [{"name": "Dixon Technologies", "percentage": 4.1}, {"name": "Persistent Systems", "percentage": 3.8}, {"name": "Crompton Greaves", "percentage": 3.6}, {"name": "Tube Investments", "percentage": 3.3}, {"name": "Jindal Steel", "percentage": 3.1}]}'),
('100016', 'HDFC Liquid Fund - Direct Plan - Growth', 'HDFC Mutual Fund', 4567.89, '2024-01-15', 'Liquid', 'Debt', 67890.50, 0.1200, 'Low', 6.80, 6.50, 6.20, '{"top_holdings": [{"name": "Government Securities", "percentage": 45.2}, {"name": "Certificate of Deposit", "percentage": 25.8}, {"name": "Commercial Paper", "percentage": 18.5}, {"name": "Treasury Bills", "percentage": 10.5}]}'),
('118834', 'Nippon India Small Cap Fund - Direct Plan - Growth', 'Nippon Life India Asset Management', 134.56, '2024-01-15', 'Small Cap', 'Equity', 14567.30, 2.1000, 'High', 33.70, 28.90, 25.40, '{"top_holdings": [{"name": "Varun Beverages", "percentage": 4.5}, {"name": "Jubilant FoodWorks", "percentage": 3.9}, {"name": "Lemon Tree Hotels", "percentage": 3.7}, {"name": "Amber Enterprises", "percentage": 3.4}, {"name": "Route Mobile", "percentage": 3.2}]}'),
('119762', 'UTI Flexi Cap Fund - Direct Plan - Growth', 'UTI Mutual Fund', 234.78, '2024-01-15', 'Flexi Cap', 'Equity', 34567.80, 1.5500, 'Moderate', 20.90, 17.60, 15.80, '{"top_holdings": [{"name": "ICICI Bank", "percentage": 7.1}, {"name": "Reliance Industries", "percentage": 6.8}, {"name": "HDFC Bank", "percentage": 6.2}, {"name": "Bharti Airtel", "percentage": 4.9}, {"name": "State Bank of India", "percentage": 4.5}]}');