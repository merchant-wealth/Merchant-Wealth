import { Providers } from "@/components/providers";
import { TopLoader } from "@/components/ui/top-loader";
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
            <body>
                <Providers>
                    <TopLoader />
                    {children}
                </Providers>
            </body>
        </html>
    );
}
