import React from 'react';
import { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
    title: 'Privacy Policy & DPDP Notice | Merchant Wealth',
    description: 'Privacy Policy and Data Protection practices under the Digital Personal Data Protection (DPDP) Act for Merchant Wealth (ARN-347114).',
    alternates: {
        canonical: 'https://merchantwealth.in/privacy',
    },
};

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-teal-500/30">
            <SiteHeader />

            <article className="pt-24 pb-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto mb-10 text-center md:text-left">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
                            Privacy Policy
                        </h1>
                        <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-light">
                            Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                    </div>

                    <div className="max-w-3xl mx-auto">
                        <div className="prose prose-lg prose-slate dark:prose-invert max-w-none 
                prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-900 dark:prose-headings:text-white
                prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-p:leading-8 
                prose-a:text-teal-600 prose-a:no-underline hover:prose-a:underline
                prose-li:text-slate-600 dark:prose-li:text-slate-300">

                            <section>
                                <h2>Usage and Disclaimer</h2>
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 not-prose mb-8">
                                    <p className="mb-4 text-slate-700 dark:text-slate-300 leading-relaxed">
                                        Merchant Wealth is an AMFI-Registered Mutual Fund Distributor (ARN-347114). We are not a SEBI-registered
                                        investment advisor or research analyst. All content is for educational and informational
                                        purposes only and should not be considered investment advice.
                                    </p>
                                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                        Please consult a qualified financial advisor before making investment decisions.
                                        Mutual fund investments are subject to market risks.
                                    </p>
                                </div>
                            </section>

                            <section>
                                <p>
                                    Merchant Wealth respects your privacy and is committed to protecting your personal information.
                                </p>
                            </section>

                            <section>
                                <h2>Information We Collect</h2>
                                <p>We may collect the following information when you interact with our website:</p>
                                <ul>
                                    <li>Name and email address (newsletter subscriptions, forms)</li>
                                    <li>Phone number (if voluntarily submitted)</li>
                                    <li>Website usage data (via cookies and analytics tools)</li>
                                </ul>
                            </section>

                            <section>
                                <h2>How We Use Your Information</h2>
                                <p>Your information may be used to:</p>
                                <ul>
                                    <li>Send newsletters and updates</li>
                                    <li>Respond to queries</li>
                                    <li>Improve website experience</li>
                                    <li>Share relevant financial content</li>
                                </ul>
                                <p className="font-medium text-emerald-600 dark:text-emerald-400">
                                    We do not sell or rent your personal data to third parties.
                                </p>
                            </section>

                            <section>
                                <h2>Cookies</h2>
                                <p>
                                    We may use cookies and analytics tools (such as Google Analytics) to understand website
                                    usage and improve performance.
                                </p>
                            </section>

                            <section>
                                <h2>Third-Party Services</h2>
                                <p>We may use trusted third-party tools for:</p>
                                <ul>
                                    <li>Email delivery</li>
                                    <li>Website analytics</li>
                                    <li>Payment processing (if introduced in the future)</li>
                                </ul>
                                <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                                    These platforms have their own privacy policies.
                                </p>
                            </section>

                            <section>
                                <h2>Data Protection</h2>
                                <p>
                                    We take reasonable measures to protect your data using secure hosting and encryption practices.
                                </p>
                            </section>

                            <section>
                                <h2>Your Rights</h2>
                                <p>You may:</p>
                                <ul>
                                    <li>Unsubscribe from emails anytime</li>
                                    <li>Request deletion of your data by contacting us</li>
                                </ul>
                            </section>

                            <section className="pt-8 mt-8 border-t border-slate-200 dark:border-slate-800">
                                <h2>Contact</h2>
                                <p>For privacy-related queries, contact:</p>
                                <div className="not-prose mt-4">
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">Email: </span>
                                    <a
                                        href="mailto:hasantmerchant@merchantwealth.in"
                                        className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                                    >
                                        hasantmerchant@merchantwealth.in
                                    </a>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </article>

            <Footer />
        </div>
    );
}
