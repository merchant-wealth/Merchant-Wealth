import React from 'react';
import { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
    title: 'Disclaimer | Merchant Wealth',
    description: 'Disclaimer for Merchant Wealth.',
};

export default function Disclaimer() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-teal-500/30">
            <SiteHeader />

            <article className="pt-24 pb-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto mb-10 text-center md:text-left">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
                            Disclaimer
                        </h1>
                        <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-light">
                            Merchant Wealth is an independent financial education platform.
                        </p>
                    </div>

                    <div className="max-w-3xl mx-auto">
                        <div className="prose prose-lg prose-slate dark:prose-invert max-w-none 
                prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-900 dark:prose-headings:text-white
                prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-p:leading-8 
                prose-a:text-teal-600 prose-a:no-underline hover:prose-a:underline
                prose-li:text-slate-600 dark:prose-li:text-slate-300">

                            <div className="bg-amber-50 dark:bg-amber-950/30 p-6 rounded-xl border border-amber-200 dark:border-amber-800 not-prose mb-8">
                                <p className="font-medium text-amber-900 dark:text-amber-100 m-0 leading-relaxed">
                                    We are not a SEBI-registered investment advisor or research analyst. The information shared on this
                                    website, newsletters, and social media is for educational and informational purposes only and
                                    should not be considered investment advice, recommendations, or solicitation to buy or sell any
                                    financial products.
                                </p>
                            </div>

                            <p>
                                All opinions expressed are personal and based on publicly available information. Financial markets
                                are subject to risks and uncertainties, and past performance does not guarantee future results.
                            </p>

                            <p className="font-semibold text-slate-900 dark:text-white">
                                Users are strongly advised to consult a qualified financial advisor before making any investment
                                decisions.
                            </p>

                            <p>
                                Mutual fund investments are subject to market risks. Please read all scheme-related documents
                                carefully before investing.
                            </p>

                            <p className="text-sm text-slate-500 dark:text-slate-400 italic mt-8 border-t border-slate-200 pt-4">
                                Merchant Wealth may introduce regulated financial services in the future after obtaining required
                                registrations.
                            </p>
                        </div>
                    </div>
                </div>
            </article>

            <Footer />
        </div>
    );
}
