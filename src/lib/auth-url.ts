/**
 * Returns the base site URL for auth redirects.
 * Prioritizes production domain, then Vercel deployment URL, then window origin.
 */
/**
 * Returns the base site URL for auth redirects.
 * Prioritizes custom site URL, then production domain https://merchantwealth.in,
 * avoiding Vercel preview deployment URLs that trigger Vercel SSO protection.
 */
export const getSiteURL = (): string => {
    let url = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;

    if (!url) {
        if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
            url = 'https://merchantwealth.in';
        } else if (typeof window !== 'undefined') {
            url = window.location.origin;
        } else {
            url = 'http://localhost:3000';
        }
    }

    // Ensure protocol is present
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = `https://${url}`;
    }

    // Ensure trailing slash
    return url.endsWith('/') ? url : `${url}/`;
};

