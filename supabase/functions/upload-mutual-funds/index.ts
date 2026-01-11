import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Initialize Supabase client with service role key for inserting data
const supabaseServiceRole = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

interface MutualFundData {
  scheme_code?: string;
  scheme_name?: string;
  amc?: string;
  amc_name?: string;
  category?: string;
  sub_category?: string;
  nav?: number | null;
  nav_date?: string | null;
  aum?: number | null;
  fund_size_cr?: number | null;
  expense_ratio?: number | null;
  returns_1y?: number | null;
  returns_1yr?: number | null;
  returns_3y?: number | null;
  returns_3yr?: number | null;
  returns_5y?: number | null;
  returns_5yr?: number | null;
  fund_manager?: string;
  risk_level?: string;
  rating?: string;
  min_sip?: number | null;
  min_lumpsum?: number | null;
  fund_age_yr?: number | null;
  sortino?: number | null;
  alpha?: number | null;
  sd?: number | null;
  beta?: number | null;
  sharpe?: number | null;
  holdings?: any;
  [key: string]: any;
}

// Helper sanitizers
const RAW_NULLS = new Set(['', '-', '--', '—', '–', '−', 'na', 'n/a', 'n.a', 'n.a.', '#n/a', 'null', 'nil', 'nan', 'none', 'not available', 'tbd']);

const allowedColumns = [
  'scheme_code','scheme_name','amc','amc_name','category','sub_category','nav','nav_date','aum','fund_size_cr',
  'expense_ratio','returns_1y','returns_1yr','returns_3y','returns_3yr','returns_5y','returns_5yr','fund_manager',
  'risk_level','rating','min_sip','min_lumpsum','fund_age_yr','sortino','alpha','sd','beta','sharpe','holdings'
] as const;

type AllowedColumn = typeof allowedColumns[number];

const numericColumns: AllowedColumn[] = [
  'nav','aum','fund_size_cr','expense_ratio','returns_1y','returns_1yr','returns_3y','returns_3yr',
  'returns_5y','returns_5yr','min_sip','min_lumpsum','fund_age_yr','sortino','alpha','sd','beta','sharpe'
];

function normalizeRaw(value: any): any {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') {
    const t = value.trim();
    if (RAW_NULLS.has(t.toLowerCase())) return null;
    return t;
  }
  return value;
}

function toNumberSafe(value: any): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return isFinite(value) ? value : null;
  if (typeof value === 'string') {
    const raw = value.trim();
    if (RAW_NULLS.has(raw.toLowerCase())) return null;
    // Handle accounting negatives like (123.45)
    const parenMatch = raw.match(/^\(([^)]+)\)$/);
    const base = parenMatch ? `-${parenMatch[1]}` : raw;
    const cleaned = base
      .replace(/[\s,]/g, '')
      .replace(/[–—−]/g, '-')
      .replace(/%/g, '')
      .replace(/[^0-9.-]/g, '');
    if (cleaned === '' || cleaned === '-' || cleaned === '.' || cleaned === '-.') return null;
    const num = Number(cleaned);
    return isNaN(num) ? null : num;
  }
  return null;
}

function normalizeDate(value: any): string | null {
  if (!value) return null;
  if (typeof value !== 'string') return null;
  const t = value.trim();
  // dd/mm/yyyy or dd-mm-yyyy
  const m = t.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) {
    const d = m[1].padStart(2, '0');
    const mo = m[2].padStart(2, '0');
    const y = m[3];
    return `${y}-${mo}-${d}`;
  }
  const d2 = new Date(t);
  if (!isNaN(d2.getTime())) return d2.toISOString().slice(0,10);
  return null;
}

function normalizeHoldings(value: any): any {
  if (value === null || value === undefined) return null;
  if (typeof value === 'object') return value;
  if (typeof value === 'string') {
    const t = value.trim();
    if (RAW_NULLS.has(t.toLowerCase())) return null;
    try { return JSON.parse(t); } catch { return null; }
  }
  return null;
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

    const { data: fundsData } = await req.json();

    if (!Array.isArray(fundsData) || fundsData.length === 0) {
      return new Response(JSON.stringify({ error: 'Invalid data format or empty array' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Processing ${fundsData.length} mutual fund records`);

    // Validate and sanitize each record
    const validatedFunds: MutualFundData[] = fundsData.map((fund, index) => {
      // Normalize raw values first
      const normalizedRaw: Record<string, any> = {};
      for (const [k, v] of Object.entries(fund || {})) {
        normalizedRaw[k] = normalizeRaw(v);
      }

      // Build sanitized object with only allowed columns
      const out: any = {};
      for (const col of allowedColumns) {
        let val = normalizedRaw[col as string];
        if (numericColumns.includes(col)) {
          val = toNumberSafe(val);
        } else if (col === 'nav_date') {
          val = normalizeDate(val);
        } else if (col === 'holdings') {
          val = normalizeHoldings(val);
        }
        out[col] = val ?? null;
      }

      // Ensure required fields have safe defaults
      out.scheme_code = out.scheme_code || `TEMP_${Date.now()}_${index}`;
      out.scheme_name = out.scheme_name || 'Unknown Fund';
      out.amc = out.amc || out.amc_name || 'Unknown AMC';
      out.category = out.category || 'Other';

      return out as MutualFundData;
    });

    // Insert data in batches with fallback per-row on error
    const batchSize = 100;
    let totalInserted = 0;
    const failed: Array<{ index: number; reason: string }> = [];

    for (let i = 0; i < validatedFunds.length; i += batchSize) {
      const batch = validatedFunds.slice(i, i + batchSize);
      const batchIndexOffset = i;
      
      console.log(`Inserting batch ${Math.floor(i / batchSize) + 1}, records ${i + 1} to ${Math.min(i + batchSize, validatedFunds.length)}`);
      
      const { error: batchError } = await supabaseServiceRole
        .from('mutual_funds')
        .insert(batch);

      if (batchError) {
        console.warn('Batch insert failed, falling back to per-row inserts:', batchError.message);
        for (let j = 0; j < batch.length; j++) {
          const row = batch[j];
          const { error: rowError } = await supabaseServiceRole
            .from('mutual_funds')
            .insert(row);
          if (rowError) {
            failed.push({ index: batchIndexOffset + j, reason: rowError.message });
          } else {
            totalInserted += 1;
          }
        }
      } else {
        totalInserted += batch.length;
      }
    }

    console.log(`Inserted: ${totalInserted}, Failed: ${failed.length}`);

    const responseBody: any = {
      success: failed.length === 0,
      message: `Uploaded ${totalInserted} records. ${failed.length > 0 ? failed.length + ' failed.' : 'All succeeded.'}`,
      count: totalInserted,
    };
    if (failed.length > 0) {
      responseBody.failed_sample = failed.slice(0, 5);
    }

    return new Response(JSON.stringify(responseBody), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Upload error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Failed to upload CSV data'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});