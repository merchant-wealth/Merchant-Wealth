const https = require('https');

function checkSearch() {
    // Searching for "Direct Growth" to see if ISINs are populated
    const url = 'https://api.mfapi.in/mf/search?q=Direct%20Growth';

    https.get(url, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            try {
                const json = JSON.parse(data);
                console.log("Search Results:", json.length);
                if (json.length > 0) {
                    console.log("First Item:", JSON.stringify(json[0], null, 2));
                }
            } catch (e) {
                console.error(e);
            }
        });
    }).on('error', err => console.error(err));
}

checkSearch();
