import React from 'react';
import { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
    title: 'Terms of Service | Merchant Wealth',
    description: 'Terms of Service for using Merchant Wealth - an AMFI-Registered Mutual Fund Distributor (ARN-347114).',
    alternates: {
        canonical: 'https://merchantwealth.in/terms',
    },
};

export default function TermsOfService() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-teal-500/30">
            <SiteHeader />

            <article className="pt-24 pb-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto mb-10 text-center md:text-left">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
                            Terms of Service
                        </h1>
                        <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-light">
                            By using this website, you agree to the following terms.
                        </p>
                    </div>

                    <div className="max-w-3xl mx-auto">
                        <div className="prose prose-lg prose-slate dark:prose-invert max-w-none 
                prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-900 dark:prose-headings:text-white
                prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-p:leading-8 
                prose-a:text-teal-600 prose-a:no-underline hover:prose-a:underline
                prose-li:text-slate-600 dark:prose-li:text-slate-300">

                            <section>
                                <h2>Educational Purpose Only</h2>
                                <p>
                                    All content provided by Merchant Wealth is for educational and informational purposes only
                                    and should not be considered financial advice.
                                </p>
                            </section>

                            <section>
                                <h2>No Investment Advice</h2>
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 not-prose mb-8">
                                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed m-0">
                                        Merchant Wealth is not a SEBI-registered investment advisor or research analyst. Users should
                                        consult a qualified professional before making investment decisions.
                                    </p>
                                </div>
                            </section>

                            <section>
                                <h2>No Guarantees</h2>
                                <p>
                                    We do not guarantee returns, accuracy, or completeness of any information shared. Financial
                                    markets involve risk.
                                </p>
                            </section>

                            <section>
                                <h2>User Responsibility</h2>
                                <p>You agree that:</p>
                                <ul>
                                    <li>You are responsible for your financial decisions</li>
                                    <li>You will conduct your own research before investing</li>
                                </ul>
                            </section>

                            <section>
                                <h2>Intellectual Property</h2>
                                <p>
                                    All content including articles, graphics, and branding belongs to Merchant Wealth and may not
                                    be reproduced without permission.
                                </p>
                            </section>

                            <section>
                                <h2>Limitation of Liability</h2>
                                <p>Merchant Wealth shall not be liable for:</p>
                                <ul>
                                    <li>Investment losses</li>
                                    <li>Errors or omissions in content</li>
                                    <li>Third-party links or services</li>
                                </ul>
                            </section>

                            <section>
                                <h2>Modifications</h2>
                                <p>
                                    We may update these terms at any time without prior notice.
                                </p>
                            </section>

                            <section className="pt-8 mt-8 border-t border-slate-200 dark:border-slate-800">
                                <h2>Jurisdiction</h2>
                                <p>
                                    These terms are governed by the laws of India.
                                </p>
                            </section>
                        </div>
                    </div>
                </div>
            </article>

            <Footer />
        </div>
    );
}
