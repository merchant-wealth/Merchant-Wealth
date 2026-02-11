import { Providers } from "@/components/providers";
import { TopLoader } from "@/components/ui/top-loader";
import { Suspense } from "react";
import "@/index.css";

export const metadata = {
    title: "Merchant Wealth",
    description: "Merchant Wealth - Financial Services",
    icons: {
        icon: '/images/favicon.png',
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
                        <TopLoader />
                    </Suspense>
                    {children}
                </Providers>
            </body>
        </html>
    );
}
