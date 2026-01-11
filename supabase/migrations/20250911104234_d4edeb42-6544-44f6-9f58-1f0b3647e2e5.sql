-- Priority 1: Fix Portfolio Data Exposure (CRITICAL)
-- Add user_id columns to portfolio tables and secure with RLS

-- Add user_id to portfolio_holdings table
ALTER TABLE public.portfolio_holdings 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add user_id to portfolio_transactions table  
ALTER TABLE public.portfolio_transactions 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update RLS policies for portfolio_holdings to restrict to user's own data
DROP POLICY IF EXISTS "Public can view portfolio holdings" ON public.portfolio_holdings;
DROP POLICY IF EXISTS "Service role can manage portfolio holdings" ON public.portfolio_holdings;

CREATE POLICY "Users can view own portfolio holdings" 
ON public.portfolio_holdings 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own portfolio holdings" 
ON public.portfolio_holdings 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own portfolio holdings" 
ON public.portfolio_holdings 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own portfolio holdings" 
ON public.portfolio_holdings 
FOR DELETE 
USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all portfolio holdings" 
ON public.portfolio_holdings 
FOR ALL 
USING (auth.role() = 'service_role'::text)
WITH CHECK (auth.role() = 'service_role'::text);

-- Update RLS policies for portfolio_transactions to restrict to user's own data
DROP POLICY IF EXISTS "Public can view transactions" ON public.portfolio_transactions;
DROP POLICY IF EXISTS "Service role can manage transactions" ON public.portfolio_transactions;

CREATE POLICY "Users can view own transactions" 
ON public.portfolio_transactions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions" 
ON public.portfolio_transactions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions" 
ON public.portfolio_transactions 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions" 
ON public.portfolio_transactions 
FOR DELETE 
USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all transactions" 
ON public.portfolio_transactions 
FOR ALL 
USING (auth.role() = 'service_role'::text)
WITH CHECK (auth.role() = 'service_role'::text);

-- Update the portfolio update trigger to work with user-specific data
CREATE OR REPLACE FUNCTION public.update_portfolio_from_transaction()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
DECLARE
  current_holding RECORD;
  new_quantity DECIMAL(15,6);
  new_avg_price DECIMAL(15,2);
BEGIN
  -- Get current holding if exists for this user
  SELECT * INTO current_holding 
  FROM public.portfolio_holdings 
  WHERE stock_symbol = NEW.stock_symbol AND user_id = NEW.user_id;
  
  IF NEW.transaction_type = 'BUY' THEN
    IF current_holding IS NULL THEN
      -- First purchase of this stock for this user
      INSERT INTO public.portfolio_holdings (
        user_id,
        stock_symbol, 
        stock_name, 
        quantity, 
        average_price, 
        sector, 
        purchase_date
      ) VALUES (
        NEW.user_id,
        NEW.stock_symbol,
        NEW.stock_name,
        NEW.quantity,
        NEW.price_per_share,
        NULL, -- Will be updated later
        NEW.transaction_date
      );
    ELSE
      -- Update existing holding
      new_quantity := current_holding.quantity + NEW.quantity;
      new_avg_price := ((current_holding.quantity * current_holding.average_price) + 
                       (NEW.quantity * NEW.price_per_share)) / new_quantity;
      
      UPDATE public.portfolio_holdings 
      SET 
        quantity = new_quantity,
        average_price = new_avg_price,
        updated_at = now()
      WHERE stock_symbol = NEW.stock_symbol AND user_id = NEW.user_id;
    END IF;
    
  ELSIF NEW.transaction_type = 'SELL' THEN
    IF current_holding IS NOT NULL THEN
      new_quantity := current_holding.quantity - NEW.quantity;
      
      IF new_quantity <= 0 THEN
        -- Sold all shares, remove from holdings
        DELETE FROM public.portfolio_holdings 
        WHERE stock_symbol = NEW.stock_symbol AND user_id = NEW.user_id;
      ELSE
        -- Update quantity (keep same average price)
        UPDATE public.portfolio_holdings 
        SET 
          quantity = new_quantity,
          updated_at = now()
        WHERE stock_symbol = NEW.stock_symbol AND user_id = NEW.user_id;
      END IF;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create profiles table for additional user information
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage all profiles" 
ON public.profiles 
FOR ALL 
USING (auth.role() = 'service_role'::text)
WITH CHECK (auth.role() = 'service_role'::text);

-- Add trigger for profiles updated_at
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  RETURN NEW;
END;
$$;

-- Trigger to create profile when user signs up
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();