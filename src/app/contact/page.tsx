import { SiteHeader } from "@/components/site-header";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/layout/Footer";

import FAQ from "@/components/sections/FAQ";
import CTA from "@/components/sections/CTA";

export const metadata = {
    title: "Contact Us",
    description: "Get in touch with Merchant Wealth for expert financial advice and wealth management services.",
    alternates: {
        canonical: 'https://merchant-wealth.com/contact',
    },
};

export default function ContactPage() {
    return (
        <div className="relative min-h-screen">
            <SiteHeader />
            <main className="pt-20">
                <Contact />
                <FAQ />
                <CTA />
            </main>
            <Footer />
        </div>
    );
}
