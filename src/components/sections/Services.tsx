"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Target, ArrowRight, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import dynamic from "next/dynamic";
const RiskAssessmentModal = dynamic(() => import("@/components/modals/RiskAssessmentModal"), { ssr: false });

const Services = () => {
  const [showRiskModal, setShowRiskModal] = useState(false);

  const services = [
    {
      icon: Search,
      title: "Mutual Fund Reviews",
      description: "We help you understand different mutual funds in simple terms. No jargon, just clear comparisons to help you choose the right funds.",
      features: ["Easy comparisons", "Clear explanations", "No complicated terms", "Honest reviews"],
      colorClasses: {
        icon: "text-emerald-500",
        bg: "bg-emerald-500/10",
        dot: "bg-emerald-500"
      }
    },
    {
      icon: Target,
      title: "Goal-Based Planning",
      description: "We help you plan your money for specific goals like buying a house, your child's education, or retirement. Simple planning, no promises.",
      features: ["Retirement planning", "Education savings", "House buying goals", "Emergency funds"],
      colorClasses: {
        icon: "text-blue-500",
        bg: "bg-blue-500/10",
        dot: "bg-blue-500"
      }
    },
  ];

  return (
    <section id="services" className="py-24 relative overflow-hidden bg-background">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl opacity-50" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium text-sm mb-6 shadow-sm">
            <Star className="w-4 h-4 mr-2 fill-primary/20" />
            Our Services
          </div>

          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-6">
            Comprehensive Financial Solutions
          </h2>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            From mutual fund selection to goal-based planning, we provide end-to-end investment solutions
            designed to grow and protect your wealth.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {services.map((service, index) => (
            <div
              key={service.title}
              className="group relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <Card className="relative h-full border-border/50 bg-card/50 backdrop-blur-xl hover:bg-card/80 transition-all duration-300 overflow-hidden rounded-3xl group-hover:shadow-2xl">
                <CardHeader className="pb-4">
                  <div className={`w-14 h-14 rounded-2xl ${service.colorClasses.bg} flex items-center justify-center mb-6 transition-transform duration-300`}>
                    <service.icon className={`w-7 h-7 ${service.colorClasses.icon}`} />
                  </div>

                  <CardTitle className="text-2xl font-bold mb-2">
                    {service.title}
                  </CardTitle>

                  <CardDescription className="text-base leading-relaxed">
                    {service.description}
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <ul className="space-y-3 mb-8">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-center text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                        <div className={`w-1.5 h-1.5 rounded-full ${service.colorClasses.dot} mr-3`} />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Button
                    className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 transition-all duration-300"
                    asChild
                  >
                    <Link href="#contact" scroll={true}>
                      Learn More
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div className="mt-20 relative rounded-3xl overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80" />
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=2565&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay" />

          <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
            <div className="max-w-xl">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
                Ready to Start Your Investment Journey?
              </h3>
              <p className="text-primary-foreground/90 text-lg">
                Take our comprehensive risk assessment to get personalized recommendations.
              </p>
            </div>
            <Button
              size="lg"
              variant="secondary"
              className="shadow-xl hover:shadow-2xl transition-all min-w-[200px] rounded-full"
              onClick={() => setShowRiskModal(true)}
            >
              Start Risk Assessment
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
      <RiskAssessmentModal isOpen={showRiskModal} onOpenChange={setShowRiskModal} />
    </section>
  );
};

export default Services;