
import { SiteHeader } from '@/components/site-header';
import Hero from '@/components/sections/Hero';
import Services from '@/components/sections/Services';

import Blog from '@/components/sections/Blog';
import FAQ from '@/components/sections/FAQ';
import CTA from '@/components/sections/CTA';

import Footer from '@/components/layout/Footer';

export default function Index() {
  const handleNewsletterClick = () => {
    // Scroll to newsletter section if it exists, or just log
    console.log("Newsletter clicked");
  };

  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main>
        <Hero />
        <Services />

        <Blog onNewsletterClick={handleNewsletterClick} />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
