"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { HelpCircle, Plus, Minus } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function FAQ() {
    const [openItem, setOpenItem] = useState<string>("");

    const faqs = [
        {
            question: "What is the minimum investment amount required?",
            answer: "We offer investment solutions for various budget levels. While some mutual funds allow SIPs starting as low as ₹500, our personalized portfolio management services typically start with a higher threshold. Contact us to discuss the best option for you."
        },
        {
            question: "Do you charge a fee for initial consultation?",
            answer: "No, our initial consultation is completely complimentary. We believe in understanding your financial goals before discussing any engagement. This allows us to assess how we can best add value to your wealth creation journey."
        },
        {
            question: "How do you select mutual funds for my portfolio?",
            answer: "Our selection process is rigorous and data-driven. We analyze funds based on historical performance, risk-adjusted returns (Sharpe ratio, Alpha), fund manager track record, and expense ratios. We also ensure your portfolio is diversified across asset classes to minimize risk."
        },
        {
            question: "Can I track my portfolio online?",
            answer: "Yes! We provide a comprehensive digital dashboard where you can track your investments 24/7. You can view your portfolio's performance, asset allocation, and download reports at your convenience."
        },
        {
            question: "Are my investments safe with Merchant Wealth?",
            answer: "We are an AMFI-registered Mutual Fund Distributor. Your investments are held directly with the respective Asset Management Companies (AMCs) or in your Demat account. We act as your advisor and facilitator; we do not handle your funds directly."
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
                                    {/* Custom Icon Logic could act here if we disabled default, but shadcn default chevron is usually fine. 
                      Let's stick to the default chevron behavior but maybe style it better via class override if needed.
                      Or we can hide the default one (usually via CSS in AccordionTrigger) and add our own.
                      For now, the default styling via className on AccordionTrigger is usually sufficient for rotation. 
                  */}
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
