/**
 * Returns the base site URL for auth redirects.
 * Prioritizes production domain, then Vercel deployment URL, then window origin.
 */
export const getSiteURL = (): string => {
    let url =
        process.env.NEXT_PUBLIC_SITE_URL ||
        process.env.NEXT_PUBLIC_VERCEL_URL ||
        (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');

    // Ensure protocol is present
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = `https://${url}`;
    }

    // Ensure trailing slash
    return url.endsWith('/') ? url : `${url}/`;
};

