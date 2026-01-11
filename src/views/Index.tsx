
import { SiteHeader } from '@/components/site-header';
import Hero from '@/components/sections/Hero';
import Services from '@/components/sections/Services';
import Research from '@/components/sections/Research';
import Blog from '@/components/sections/Blog';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/layout/Footer';
import { useState } from 'react';
import { Fund, FUNDS } from '@/lib/mock-data';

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
        <Research />
        <Blog onNewsletterClick={handleNewsletterClick} />
        <Contact onNewsletterClick={handleNewsletterClick} />
      </main>
      <Footer />
    </div>
  );
}
