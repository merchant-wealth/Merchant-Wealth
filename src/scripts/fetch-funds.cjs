const fs = require('fs');
const path = require('path');

const OUTPUT_FILE = path.join(__dirname, '../data/funds.json');
const OUTPUT_DIR = path.dirname(OUTPUT_FILE);

if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Concurrency limit for our reliable worker queue
const CONCURRENCY = 15;

// --- Helper: Fetch with Timeout & Retry ---
async function fetchWithRetry(url, retries = 2) {
    for (let i = 0; i <= retries; i++) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout
            const res = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!res.ok) {
                if (res.status === 404) return null; // Not found is final
                throw new Error(`Status ${res.status} `);
            }
            return await res.json();
        } catch (e) {
            if (i === retries) return null; // Give up
            await new Promise(r => setTimeout(r, 1000 * (i + 1))); // Backoff
        }
    }
    return null;
}

// --- Mapper ---
function mapToAppSchema(apiData, mfapiMeta) {
    if (!apiData) return null;

    let riskLevel = "Very High";
    if (apiData.crisil_rating) {
        riskLevel = apiData.crisil_rating.replace(" Risk", "");
    }

    // Use MFAPI name as it's often cleaner, or fall back to Kuvera
    const name = apiData.name || mfapiMeta.schemeName;

    let aum = typeof apiData.aum === 'number' ? apiData.aum : parseFloat(apiData.aum || 0);

    return {
        id: apiData.ISIN,
        name: name,
        category: apiData.category || "Equity",
        subCategory: apiData.fund_category || apiData.category,
        fundHouse: apiData.fund_house || "Unknown",
        nav: apiData.nav ? apiData.nav.nav : 0,
        riskLevel: riskLevel,
        returns1y: apiData.returns ? apiData.returns.year_1 : 0,
        returns3y: apiData.returns ? apiData.returns.year_3 : 0,
        returns5y: apiData.returns ? apiData.returns.year_5 : 0,
        expenseRatio: parseFloat(apiData.expense_ratio || 0),
        aum: aum,
        rating: apiData.rating,
        volatility: apiData.volatility
    };
}

async function processFund(scheme, results) {
    // Stage 1: Get ISIN from MFAPI Detail
    // scheme = { schemeCode: 123, schemeName: "..." }
    const mfDetail = await fetchWithRetry(`https://api.mfapi.in/mf/${scheme.schemeCode}`, 1);

    // MFAPI generic structure: { meta: { isin_growth: "...", ... } }
    if (!mfDetail || !mfDetail.meta) return;

    const isin = mfDetail.meta.isin_growth;
    if (!isin) return; // No ISIN found

    // Stage 2: Get Rich Data from Kuvera
    const kuveraData = await fetchWithRetry(`https://mf.captnemo.in/kuvera/${isin}`, 1);

    // Kuvera returns array [ { ... } ]
    if (!kuveraData || !kuveraData[0]) return;

    const mapped = mapToAppSchema(kuveraData[0], scheme);
    if (mapped) {
        results.push(mapped);
    }
}

async function main() {
    console.log("Fetching Master List from MFAPI...");
    const masterList = await fetchWithRetry('https://api.mfapi.in/mf');

    if (!masterList || !Array.isArray(masterList)) {
        console.error("Failed to fetch master list.");
        process.exit(1);
    }

    // Filter for 'Direct' and 'Growth'
    // We exclude 'Idcw', 'Div', 'Dividend' to be safe, though 'Growth' check usually handles it
    const candidates = masterList.filter(s => {
        const name = s.schemeName.toLowerCase();
        // Must have Direct and Growth
        if (!name.includes('direct') || !name.includes('growth')) return false;
        // Exclude some common non-growth keywords if they appear alongside growth (rare but possible)
        if (name.includes('idcw') || name.includes('dividend')) return false;
        return true;
    });

    console.log(`Found ${candidates.length} Direct Growth candidates out of ${masterList.length} schemes.`);

    // Worker queue
    const results = [];
    let processed = 0;
    const total = candidates.length;

    // Simple worker function
    const runWorker = async () => {
        while (candidates.length > 0) {
            const item = candidates.shift();
            if (!item) continue; // In case another worker already shifted the last item
            await processFund(item, results);
            processed++;
            if (processed % 50 === 0 || processed === total) {
                process.stdout.write(`\rProgress: ${processed}/${total} | Processed (${Math.round(processed / total * 100)}%) | Found: ${results.length}`);
            }
        }
    };

    const workers = Array(CONCURRENCY).fill(null).map(() => runWorker());
    await Promise.all(workers);

    console.log(`\n\nFetched ${results.length} valid funds with rich data.`);

    // Final output structure
    const finalJson = {
        lastUpdated: new Date().toISOString(),
        items: results
    };

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(finalJson, null, 2));
    console.log(`Saved to ${OUTPUT_FILE}`);
}

main();
