import { SiteHeader } from "@/components/site-header";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/layout/Footer";

import FAQ from "@/components/sections/FAQ";
import CTA from "@/components/sections/CTA";

export const metadata = {
    title: "Contact Us",
    description: "Get in touch with Hasan Merchant at Merchant Wealth for transparent mutual fund distribution and investment inquiries.",
    alternates: {
        canonical: 'https://merchantwealth.in/contact',
    },
};

export default function ContactPage() {
    return (
        <div className="relative min-h-screen">
            <SiteHeader />
            <main className="pt-24 md:pt-28">
                <Contact />
                <FAQ />
                <CTA />
            </main>
            <Footer />
        </div>
    );
}
