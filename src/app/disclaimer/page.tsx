import React from 'react';
import { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { ShieldCheck, Info, AlertTriangle, ExternalLink } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Regulatory Disclaimer & Disclosures | Merchant Wealth',
    description: 'Statutory regulatory disclosures, AMFI registration details (ARN-347114), commission structure, and scheme risk notices for Merchant Wealth.',
    alternates: {
        canonical: 'https://merchantwealth.in/disclaimer',
    },
};

export default function Disclaimer() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-teal-500/30">
            <SiteHeader />

            <article className="pt-24 pb-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto mb-10 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                            <ShieldCheck className="w-4 h-4" />
                            <span>AMFI Registered Mutual Fund Distributor</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-tight mb-4 leading-tight">
                            Regulatory Disclaimers & Disclosures
                        </h1>
                        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-light">
                            Transparency and compliance with SEBI and AMFI guidelines are fundamental to how Merchant Wealth operates.
                        </p>
                    </div>

                    <div className="max-w-3xl mx-auto space-y-10 text-slate-700 dark:text-slate-300 leading-relaxed">
                        
                        {/* Status & ARN Box */}
                        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Info className="w-5 h-5 text-teal-600" />
                                Registration Status
                            </h2>
                            <p className="text-sm">
                                <strong>Entity / Sole Proprietor:</strong> Hasan Merchant (operating as Merchant Wealth)
                            </p>
                            <p className="text-sm">
                                <strong>AMFI Registration Number (ARN):</strong> ARN-347114
                            </p>
                            <p className="text-sm">
                                <strong>Category:</strong> AMFI-Registered Mutual Fund Distributor (Individual)
                            </p>
                            <p className="text-sm">
                                <strong>Verification:</strong> You can verify our ARN registration details directly on the official{' '}
                                <a 
                                    href="https://www.amfiindia.com/locate-your-nearest-mutual-fund-distributor-agent" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="text-teal-600 hover:text-teal-500 underline inline-flex items-center gap-1 font-medium"
                                >
                                    AMFI Locate Distributor Portal <ExternalLink className="w-3.5 h-3.5" />
                                </a>.
                            </p>
                        </div>

                        {/* Distributor vs Advisor notice */}
                        <div className="bg-amber-50 dark:bg-amber-950/20 p-6 rounded-2xl border border-amber-200 dark:border-amber-900/40">
                            <h2 className="text-lg font-bold text-amber-900 dark:text-amber-300 flex items-center gap-2 mb-2">
                                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                                Regulatory Scope of Services
                            </h2>
                            <p className="text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                                Merchant Wealth is an AMFI-Registered Mutual Fund Distributor. We provide financial education, investment execution, and ongoing folio tracking services for mutual funds.
                                <strong> We are NOT a SEBI-registered Investment Adviser (RIA) or Research Analyst (RA).</strong> We do not offer fee-based investment advisory services, nor do we provide Portfolio Management Services (PMS).
                                If you require fee-only, comprehensive financial planning where an adviser charges a direct consultation or percentage fee without receiving distributor commissions, you should consult an independent SEBI-registered Investment Adviser.
                            </p>
                        </div>

                        {/* Commission and Remuneration Disclosure */}
                        <section className="space-y-3">
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                Commission & Remuneration Disclosure
                            </h2>
                            <p>
                                In accordance with SEBI circulars and AMFI code of conduct, all mutual fund distributors are required to disclose commission structures to investors.
                            </p>
                            <p>
                                Merchant Wealth facilitates investments in <strong>Regular Plans</strong> of Mutual Funds. As a distributor, Merchant Wealth receives trail commission directly from the Asset Management Companies (AMCs) out of the scheme&apos;s Total Expense Ratio (TER). 
                            </p>
                            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-400">
                                <li><strong>Direct cost to investor:</strong> ₹0. We do not charge investors any upfront advisory or transaction fees.</li>
                                <li><strong>Trail Commission:</strong> Commissions vary between 0.10% to 1.25% p.a. depending on asset class (equity, debt, hybrid, liquid) and AMC scheme structures. Scheme-specific commission rates are available upon request.</li>
                            </ul>
                        </section>

                        {/* Direct vs Regular Plans */}
                        <section className="space-y-3">
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                Direct Plans vs. Regular Plans
                            </h2>
                            <p>
                                Investors should be aware that all mutual fund schemes offer two route options:
                            </p>
                            <div className="grid md:grid-cols-2 gap-4 pt-2">
                                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Direct Plans</h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        Purchased directly from the AMC or via direct platforms. They have a lower Total Expense Ratio (TER) because no distributor commission is paid. Investors manage their own selection, execution, and paperwork.
                                    </p>
                                </div>
                                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Regular Plans</h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        Purchased through AMFI-registered distributors like Merchant Wealth. Distributor trail commission is included in the TER. In return, investors receive guided onboarding, risk assessment frameworks, ongoing folio monitoring, and customer support.
                                    </p>
                                </div>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 pt-1">
                                Investors have the absolute right to choose between Direct and Regular plans.
                            </p>
                        </section>

                        {/* Conflict of Interest & Affiliations */}
                        <section className="space-y-3">
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                Conflict of Interest & External Affiliations
                            </h2>
                            <p>
                                Hasan Merchant is professionally associated with Wint Wealth (a financial technology platform for debt and fixed-income assets). Any mention, article, or content relating to bonds, fixed income, or alternative instruments on this website or in our newsletter is strictly for educational and informational purposes. Merchant Wealth does not solicit, execute, or sell debt securities under its mutual fund distribution ARN. Investors are urged to independently review product risks before investing in any fixed-income products.
                            </p>
                        </section>

                        {/* Market Risk Notice */}
                        <section className="space-y-3">
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                Mutual Fund Market Risk Notice
                            </h2>
                            <p>
                                Mutual Fund investments are subject to market risks. Please read all scheme-related documents—including the Scheme Information Document (SID), Key Information Memorandum (KIM), and Statement of Additional Information (SAI)—carefully before investing.
                            </p>
                            <p>
                                Past performance of any mutual fund scheme or index is not indicative of future results. NAVs may go up or down based on market forces. Merchant Wealth does not guarantee any specific returns, capital preservation, or risk-free outcomes.
                            </p>
                        </section>

                        {/* Folio Ownership */}
                        <section className="space-y-3">
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                Safety of Units & Folio Ownership
                            </h2>
                            <p>
                                Merchant Wealth never holds or touches investor funds. All financial transactions are executed directly with the respective Asset Management Companies (AMCs) or through regulated exchange/clearing platforms (such as BSE StAR MF / NSE NMF II). Units are credited directly to your folio registered with the registrar and transfer agents (CAMS / KFintech) or in your depository demat account.
                            </p>
                        </section>

                    </div>
                </div>
            </article>

            <Footer />
        </div>
    );
}
