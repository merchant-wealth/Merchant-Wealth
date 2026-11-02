import { SiteHeader } from "@/components/site-header";
import Footer from "@/components/layout/Footer";
import SipCalculatorView from "@/views/SipCalculatorView";

export const metadata = {
    title: "SIP Calculator | Calculate Mutual Fund Returns & Wealth Growth",
    description: "Calculate expected wealth growth and compounded returns on your monthly SIP, lumpsum, and step-up mutual fund investments with Merchant Wealth (AMFI ARN-347114).",
    alternates: {
        canonical: "https://merchantwealth.in/calculator",
    },
    openGraph: {
        title: "SIP Calculator | Calculate Mutual Fund Returns",
        description: "Calculate expected wealth growth and compounded returns on your monthly SIP & lumpsum investments with Merchant Wealth.",
        url: "https://merchantwealth.in/calculator",
        siteName: "Merchant Wealth",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "SIP Calculator | Merchant Wealth",
        description: "Calculate expected returns on monthly SIP & lumpsum mutual fund investments.",
    },
};

export default function CalculatorPage() {
    return (
        <div className="relative min-h-screen bg-background flex flex-col justify-between">
            <SiteHeader />
            <main className="pt-24 md:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex-1">
                <SipCalculatorView isDashboard={false} />
            </main>
            <Footer />
        </div>
    );
}
