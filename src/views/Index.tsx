
import Navigation from '@/components/layout/Navigation';
import Hero from '@/components/sections/Hero';
import Footer from '@/components/layout/Footer';

export default function Index() {
  return (
    <div className="relative min-h-screen">
      <Navigation />
      <main>
        <Hero />
      </main>
      <Footer />
    </div>
  );
}
