"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { HelpCircle } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function FAQ() {
    const [openItem, setOpenItem] = useState<string>("");

    const faqs = [
        {
            question: "What is the minimum investment amount required?",
            answer: "Mutual funds cater to every investor size. Systematic Investment Plans (SIPs) can start with as little as ₹500 per month, while lump sum investments typically start from ₹1,000 to ₹5,000 depending on the AMC scheme guidelines. We help you design a disciplined plan tailored to your monthly savings capacity."
        },
        {
            question: "Do you charge any consultation or advisory fees?",
            answer: "No, we do not charge any upfront, transaction, or advisory fees from investors. As an AMFI-Registered Mutual Fund Distributor (ARN-347114), our financial education, risk profiling, and onboarding assistance are completely complimentary. We receive regulated trail commissions directly from Asset Management Companies (AMCs) for Regular Plans as per SEBI guidelines."
        },
        {
            question: "How are mutual fund schemes evaluated and compared?",
            answer: "We use a rigorous, data-driven framework to evaluate schemes across categories. We examine risk-adjusted metrics (Sharpe ratio, Standard Deviation, Alpha), fund manager consistency across market cycles, portfolio overlap, and expense ratios (TER) to help you understand suitable scheme allocations."
        },
        {
            question: "Can I track my portfolio online?",
            answer: "Yes! We provide a comprehensive digital dashboard where you can track your investments 24/7. You can view your portfolio's performance, asset allocation, and download reports at your convenience."
        },
        {
            question: "Are my investments safe with Merchant Wealth?",
            answer: "Yes, completely safe. Merchant Wealth is an AMFI-registered Mutual Fund Distributor (ARN-347114). We never touch, hold, or pool your money. All investments are transacted directly with SEBI-regulated Asset Management Companies (AMCs) or exchange clearing platforms. Your units are registered directly in your own folio with RTAs (CAMS / KFintech) or in your Demat account, ensuring 100% legal ownership remains with you."
        }
    ];

    return (
        <section className="py-24 bg-background relative overflow-hidden">
            {/* Subtle Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10" />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <Badge variant="outline" className="mb-4 py-1.5 px-4 border-primary/20 bg-primary/5 text-primary rounded-full text-sm font-medium">
                        <HelpCircle className="w-3.5 h-3.5 mr-2" />
                        Support
                    </Badge>
                    <h2 className="text-4xl md:text-5xl font-poppins font-bold text-foreground mb-6 tracking-tight">
                        Common Questions
                    </h2>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                        Find clear answers to help you navigate your wealth creation journey with confidence.
                    </p>
                </div>

                <Accordion
                    type="single"
                    collapsible
                    className="namespace-y-4"
                    onValueChange={setOpenItem}
                >
                    {faqs.map((faq, index) => {
                        const value = `item-${index}`;
                        const isOpen = openItem === value;

                        return (
                            <AccordionItem
                                key={index}
                                value={value}
                                className={cn(
                                    "border border-border/40 rounded-2xl px-6 bg-card/40 backdrop-blur-sm mb-4 transition-all duration-300",
                                    isOpen ? "bg-card shadow-lg ring-1 ring-primary/20 border-primary/20" : "hover:bg-card/60 hover:border-primary/10"
                                )}
                            >
                                <AccordionTrigger
                                    className="text-left font-medium text-lg py-5 hover:no-underline [&[data-state=open]>svg]:rotate-180"
                                >
                                    <span className={cn("flex-1 mr-4 transition-colors", isOpen ? "text-primary" : "text-foreground")}>
                                        {faq.question}
                                    </span>
                                </AccordionTrigger>
                                <AccordionContent className="text-muted-foreground pb-6 text-base leading-relaxed">
                                    <div className="pt-2 border-t border-dashed border-border/50">
                                        {faq.answer}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        );
                    })}
                </Accordion>
            </div>
        </section>
    );
}
