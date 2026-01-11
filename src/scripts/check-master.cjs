const https = require('https');

function fetchMaster() {
    https.get('https://api.mfapi.in/mf', (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            try {
                const json = JSON.parse(data);
                console.log("Total schemes:", json.length);
                console.log("First item:", JSON.stringify(json[0], null, 2));

                const directGrowth = json.filter(s =>
                    s.schemeName.toLowerCase().includes('direct') &&
                    s.schemeName.toLowerCase().includes('growth')
                );
                console.log("Direct Growth schemes:", directGrowth.length);
                if (directGrowth.length > 0) {
                    console.log("First Direct Growth:", JSON.stringify(directGrowth[0], null, 2));
                }
            } catch (e) {
                console.error(e);
            }
        });
    }).on('error', err => console.error(err));
}

fetchMaster();
