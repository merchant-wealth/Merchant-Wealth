import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Initialize Supabase client with service role key
const supabaseServiceRole = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

interface AMFIFund {
  scheme_code: string;
  scheme_name: string;
  nav: number;
  nav_date: string;
  amc: string;
}

// Parse AMFI NAV data
function parseAMFIData(text: string): AMFIFund[] {
  const lines = text.split('\n');
  const funds: AMFIFund[] = [];
  let currentAMC = '';
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    // Check if line is AMC name (no semicolons)
    if (!trimmed.includes(';')) {
      currentAMC = trimmed;
      continue;
    }
    
    // Parse fund data: Scheme Code;ISIN Div Payout/ISIN Growth;ISIN Div Reinvestment;Scheme Name;Net Asset Value;Date
    const parts = trimmed.split(';');
    if (parts.length >= 5) {
      const schemeCode = parts[0].trim();
      const schemeName = parts[3].trim();
      const navStr = parts[4].trim();
      const dateStr = parts[5]?.trim();
      
      // Skip if NAV is not available
      if (!navStr || navStr === 'N.A.' || navStr === '-') continue;
      
      const nav = parseFloat(navStr);
      if (isNaN(nav)) continue;
      
      // Parse date (DD-MMM-YYYY format)
      let navDate = '';
      if (dateStr && dateStr !== 'N.A.') {
        try {
          const date = new Date(dateStr);
          navDate = date.toISOString().split('T')[0];
        } catch {
          navDate = new Date().toISOString().split('T')[0];
        }
      } else {
        navDate = new Date().toISOString().split('T')[0];
      }
      
      funds.push({
        scheme_code: schemeCode,
        scheme_name: schemeName,
        nav,
        nav_date: navDate,
        amc: currentAMC
      });
    }
  }
  
  return funds;
}

// Categorize funds based on scheme name
function categorizeFund(schemeName: string): { category: string; sub_category: string; risk_level: string } {
  const name = schemeName.toLowerCase();
  
  let category = 'Hybrid';
  let sub_category = 'Other';
  let risk_level = 'Moderate';
  
  // Equity funds
  if (name.includes('equity') || name.includes('large cap') || name.includes('mid cap') || 
      name.includes('small cap') || name.includes('multi cap') || name.includes('flexi cap') ||
      name.includes('sectoral') || name.includes('thematic') || name.includes('elss')) {
    category = 'Equity';
    risk_level = 'High';
    
    if (name.includes('large cap')) sub_category = 'Large Cap';
    else if (name.includes('mid cap')) sub_category = 'Mid Cap';
    else if (name.includes('small cap')) sub_category = 'Small Cap';
    else if (name.includes('multi cap') || name.includes('flexi cap')) sub_category = 'Multi Cap';
    else if (name.includes('elss')) sub_category = 'ELSS';
    else if (name.includes('sectoral') || name.includes('thematic')) sub_category = 'Sectoral/Thematic';
    else sub_category = 'Diversified';
  }
  
  // Debt funds
  else if (name.includes('debt') || name.includes('bond') || name.includes('gilt') || 
           name.includes('liquid') || name.includes('ultra short') || name.includes('short term') ||
           name.includes('medium term') || name.includes('long term') || name.includes('duration')) {
    category = 'Debt';
    risk_level = 'Low to Moderate';
    
    if (name.includes('liquid')) sub_category = 'Liquid';
    else if (name.includes('ultra short')) sub_category = 'Ultra Short Duration';
    else if (name.includes('short')) sub_category = 'Short Duration';
    else if (name.includes('medium')) sub_category = 'Medium Duration';
    else if (name.includes('long')) sub_category = 'Long Duration';
    else if (name.includes('gilt')) sub_category = 'Gilt';
    else sub_category = 'Corporate Bond';
  }
  
  // Hybrid funds
  else if (name.includes('hybrid') || name.includes('balanced') || name.includes('aggressive') ||
           name.includes('conservative') || name.includes('arbitrage')) {
    category = 'Hybrid';
    risk_level = 'Moderate';
    
    if (name.includes('aggressive')) sub_category = 'Aggressive Hybrid';
    else if (name.includes('conservative')) sub_category = 'Conservative Hybrid';
    else if (name.includes('arbitrage')) sub_category = 'Arbitrage';
    else sub_category = 'Balanced Hybrid';
  }
  
  // Solution Oriented
  else if (name.includes('retirement') || name.includes('children')) {
    category = 'Solution Oriented';
    sub_category = name.includes('retirement') ? 'Retirement Fund' : 'Children\'s Fund';
    risk_level = 'Moderate';
  }
  
  // Index/ETF
  else if (name.includes('index') || name.includes('etf') || name.includes('nifty') || name.includes('sensex')) {
    category = 'Index';
    sub_category = 'Index Fund';
    risk_level = 'Moderate to High';
  }
  
  return { category, sub_category, risk_level };
}

async function fetchAMFIData(): Promise<AMFIFund[]> {
  console.log('Fetching AMFI NAV data...');
  
  try {
    const response = await fetch('https://www.amfiindia.com/spages/NAVAll.txt');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const text = await response.text();
    const funds = parseAMFIData(text);
    
    console.log(`Parsed ${funds.length} funds from AMFI data`);
    return funds;
  } catch (error) {
    console.error('Error fetching AMFI data:', error);
    throw error;
  }
}

async function updateMutualFunds() {
  console.log('Starting mutual fund data sync...');
  
  try {
    // Fetch fresh NAV data from AMFI
    const amfiFunds = await fetchAMFIData();
    
    if (amfiFunds.length === 0) {
      throw new Error('No funds data received from AMFI');
    }
    
    // Process and enhance fund data
    const processedFunds = amfiFunds.map(fund => {
      const { category, sub_category, risk_level } = categorizeFund(fund.scheme_name);
      
      return {
        scheme_code: fund.scheme_code,
        scheme_name: fund.scheme_name,
        amc: fund.amc,
        nav: fund.nav,
        nav_date: fund.nav_date,
        category,
        sub_category,
        risk_level,
        // Set default values for other fields
        aum: null,
        expense_ratio: null,
        returns_1y: null,
        returns_3y: null,
        returns_5y: null,
        fund_manager: null,
        rating: null,
        min_sip: null,
        min_lumpsum: null,
        fund_age_yr: null,
        sortino: null,
        alpha: null,
        sd: null,
        beta: null,
        sharpe: null,
        holdings: null,
        updated_at: new Date().toISOString()
      };
    });
    
    console.log(`Processing ${processedFunds.length} funds...`);
    
    // Insert/Update funds in batches
    const batchSize = 100;
    let totalProcessed = 0;
    
    for (let i = 0; i < processedFunds.length; i += batchSize) {
      const batch = processedFunds.slice(i, i + batchSize);
      
      // Use upsert to update existing records or insert new ones
      const { error } = await supabaseServiceRole
        .from('mutual_funds')
        .upsert(batch, { 
          onConflict: 'scheme_code',
          ignoreDuplicates: false 
        });
      
      if (error) {
        console.error(`Error in batch ${Math.floor(i / batchSize) + 1}:`, error);
        continue;
      }
      
      totalProcessed += batch.length;
      console.log(`Processed batch ${Math.floor(i / batchSize) + 1}, total: ${totalProcessed}`);
    }
    
    console.log(`Successfully synchronized ${totalProcessed} mutual funds`);
    
    return {
      success: true,
      message: `Successfully synchronized ${totalProcessed} mutual funds`,
      processed: totalProcessed,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Sync error:', error);
    throw error;
  }
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    const result = await updateMutualFunds();
    
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    
  } catch (error) {
    console.error('Function error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Failed to sync mutual funds data',
      timestamp: new Date().toISOString()
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});