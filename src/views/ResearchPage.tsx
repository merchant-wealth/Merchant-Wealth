import Navigation from "@/components/layout/Navigation";
import Research from "@/components/sections/Research";
import Footer from "@/components/layout/Footer";

const ResearchPage = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="pt-16">
        <Research />
      </main>
      <Footer />
    </div>
  );
};

export default ResearchPage;