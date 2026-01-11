async function checkMasterList() {
    try {
        const res = await fetch('https://api.mfapi.in/mf');
        const data = await res.json();
        console.log("Total schemes:", data.length);
        console.log("First item:", JSON.stringify(data[0], null, 2));

        // Check for Direct Growth
        const directGrowth = data.filter(s =>
            s.schemeName.toLowerCase().includes('direct') &&
            s.schemeName.toLowerCase().includes('growth')
        );
        console.log("Direct Growth schemes:", directGrowth.length);
        console.log("First Direct Growth:", JSON.stringify(directGrowth[0], null, 2));
    } catch (e) {
        console.error(e);
    }
}

checkMasterList();
