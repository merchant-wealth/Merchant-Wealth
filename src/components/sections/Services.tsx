import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Target, BarChart3, PieChart, ArrowRight, Star } from "lucide-react";
import { useRouter } from "next/navigation";

const Services = () => {
  const router = useRouter();

  const services = [
    {
      icon: Search,
      title: "Mutual Fund Reviews",
      description: "We help you understand different mutual funds in simple terms. No jargon, just clear comparisons to help you choose the right funds.",
      features: ["Easy comparisons", "Clear explanations", "No complicated terms", "Honest reviews"],
      color: "secondary",
    },
    {
      icon: Target,
      title: "Goal-Based Planning",
      description: "We help you plan your money for specific goals like buying a house, your child's education, or retirement. Simple planning, no promises.",
      features: ["Retirement planning", "Education savings", "House buying goals", "Emergency funds"],
      color: "primary",
    },
  ];

  return (
    <section id="services" className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 text-secondary font-medium text-sm mb-6">
            <Star className="w-4 h-4 mr-2" />
            Our Services
          </div>

          <h2 className="text-3xl md:text-5xl font-poppins font-bold text-primary mb-6">
            Comprehensive Financial Solutions
          </h2>

          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            From mutual fund selection to goal-based planning, we provide end-to-end investment solutions
            designed to grow and protect your wealth.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((service, index) => (
            <Card
              key={service.title}
              className="group relative overflow-hidden bg-card/80 backdrop-blur-sm border-border/50 card-hover cursor-pointer transition-all duration-500 hover:shadow-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Gradient Background on Hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-muted/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

              <CardHeader className="relative z-10">
                <div className={`w-12 h-12 rounded-xl bg-${service.color}/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <service.icon className={`w-6 h-6 text-${service.color}`} />
                </div>

                <CardTitle className="text-xl font-poppins font-bold text-primary group-hover:text-secondary transition-colors duration-300">
                  {service.title}
                </CardTitle>

                <CardDescription className="text-muted-foreground">
                  {service.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="relative z-10">
                {/* Features List */}
                <ul className="space-y-2 mb-6">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-center text-sm text-muted-foreground">
                      <div className="w-1.5 h-1.5 rounded-full bg-secondary mr-3"></div>
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <div
                  data-variation="ghost" // changed here
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 w-full group-hover:bg-secondary/10 group-hover:text-secondary transition-all duration-300"
                  onClick={() => {
                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Learn More
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </div>

              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="bg-gradient-hero rounded-3xl p-8 md:p-12 text-center">
            <h3 className="text-2xl md:text-3xl font-poppins font-bold text-primary-foreground mb-4">
              Ready to Start Your Investment Journey?
            </h3>
            <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Take our comprehensive risk assessment to get personalized mutual fund recommendations
              tailored to your financial goals and risk tolerance.
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="bg-background text-primary hover:bg-background/90 px-8 py-4 text-lg shadow-lg"
              onClick={() => router.push('/risk-assessment')}
            >
              Start Risk Assessment
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;