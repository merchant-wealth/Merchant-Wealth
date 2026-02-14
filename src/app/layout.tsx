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
        default: "Merchant Wealth | Holistic Wealth Management & Financial Planning",
        template: "%s | Merchant Wealth"
    },
    description: "Merchant Wealth offers expert financial planning, investment strategies, and holistic wealth management services to help you achieve financial freedom and preserve your legacy.",
    keywords: [
        "Wealth Management",
        "Financial Planning",
        "Investment Strategies",
        "Portfolio Management",
        "Risk Assessment",
        "Retirement Planning",
        "Estate Planning",
        "Hasan Merchant",
        "Merchant Wealth"
    ],
    authors: [{ name: "Hasan Merchant" }],
    creator: "Hasan Merchant",
    metadataBase: new URL("https://merchant-wealth.com"),
    openGraph: {
        type: "website",
        locale: "en_US",
        url: "https://merchant-wealth.com",
        title: "Merchant Wealth | Holistic Wealth Management",
        description: "Expert financial planning and investment strategies for your financial freedom.",
        siteName: "Merchant Wealth",
        images: [
            {
                url: '/images/og-image.jpg', // Ensure this exists or use a default
                width: 1200,
                height: 630,
                alt: 'Merchant Wealth',
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Merchant Wealth | Holistic Wealth Management",
        description: "Expert financial planning and investment strategies for your financial freedom.",
        creator: "@merchantwealth",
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
            <body className={`font-sans ${fontSans.variable} antialiased`}>
                <Providers>
                    <Suspense fallback={null}>
                        <NextTopLoader
                            color="var(--primary)"
                            initialPosition={0.08}
                            crawlSpeed={200}
                            height={4}
                            crawl={true}
                            showSpinner={false}
                            easing="ease"
                            speed={200}
                            shadow="0 0 10px var(--primary),0 0 5px var(--primary)"
                            zIndex={99999}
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
