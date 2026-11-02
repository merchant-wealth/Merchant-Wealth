import { Providers } from "@/components/providers";
import NextTopLoader from 'nextjs-toploader';
import { Suspense } from "react";
import "@/index.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";

export const metadata = {
    title: {
        default: "Merchant Wealth | AMFI-Registered Mutual Fund Distributor",
        template: "%s | Merchant Wealth"
    },
    description: "Merchant Wealth is an AMFI-registered Mutual Fund Distributor (ARN-347114). We provide transparent mutual fund distribution, SIP structuring, and investor education in Mumbai, India.",
    keywords: [
        "Mutual Fund Distributor Mumbai",
        "AMFI Registered Distributor",
        "Mutual Funds India",
        "SIP Investment",
        "Goal Based SIP",
        "Hasan Merchant",
        "Merchant Wealth",
        "ARN-347114"
    ],
    authors: [{ name: "Hasan Merchant" }],
    creator: "Hasan Merchant",
    metadataBase: new URL("https://merchantwealth.in"),
    alternates: {
        canonical: "https://merchantwealth.in",
    },
    openGraph: {
        type: "website",
        locale: "en_IN",
        url: "https://merchantwealth.in",
        title: "Merchant Wealth | AMFI-Registered Mutual Fund Distributor",
        description: "Transparent mutual fund distribution, disciplined SIP structuring, and investor education. AMFI ARN-347114.",
        siteName: "Merchant Wealth",
        images: [
            {
                url: '/images/og-image.jpg',
                width: 1200,
                height: 630,
                alt: 'Merchant Wealth - AMFI Registered Mutual Fund Distributor',
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Merchant Wealth | AMFI-Registered Mutual Fund Distributor",
        description: "Transparent mutual fund distribution and investor education. AMFI ARN-347114.",
        creator: "@merchantwealth_",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    icons: {
        icon: '/images/favicon.png',
        apple: '/images/apple-touch-icon.png',
    },
};

import { fontSans } from "./fonts";

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
                <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
                <link rel="dns-prefetch" href="https://api.fontshare.com" />
                <link rel="dns-prefetch" href="https://cdn.fontshare.com" />
            </head>
            <body className={`font-sans ${fontSans.variable} antialiased`}>
                <Providers>
                    <Suspense fallback={null}>
                        <NextTopLoader
                            color="#059669"
                            initialPosition={0.08}
                            crawlSpeed={200}
                            height={3}
                            crawl={true}
                            showSpinner={false}
                            easing="ease"
                            speed={200}
                            shadow="0 0 12px #059669, 0 0 6px #10b981"
                            zIndex={999999}
                        />
                    </Suspense>
                    {children}
                    <Analytics />
                    <SpeedInsights />
                    <CookieConsent />
                    <GoogleAnalytics />
                </Providers>
            </body>
        </html>
    );
}
