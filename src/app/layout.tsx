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

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className="font-sans antialiased">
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
