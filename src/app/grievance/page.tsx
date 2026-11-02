import React from 'react';
import { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import Footer from '@/components/layout/Footer';
import { ShieldCheck, Mail, Phone, ExternalLink, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Grievance Redressal Mechanism | Merchant Wealth',
    description: 'Investor Grievance Redressal mechanism, escalation matrix, SEBI SCORES, and SMART ODR details for Merchant Wealth (ARN-347114).',
    alternates: {
        canonical: 'https://merchantwealth.in/grievance',
    },
};

export default function GrievanceRedressal() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-teal-500/30">
            <SiteHeader />

            <article className="pt-24 pb-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto mb-10 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                            <ShieldCheck className="w-4 h-4" />
                            <span>Investor Protection & Compliance</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-tight mb-4 leading-tight">
                            Grievance Redressal Mechanism
                        </h1>
                        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-light">
                            We are committed to resolving investor concerns with full transparency, accountability, and in accordance with AMFI and SEBI guidelines.
                        </p>
                    </div>

                    <div className="max-w-3xl mx-auto space-y-10 text-slate-700 dark:text-slate-300 leading-relaxed">
                        
                        {/* Escalation Step 1 */}
                        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-teal-600 text-white font-bold text-sm">1</span>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">
                                    Level 1: Grievance Officer (Merchant Wealth)
                                </h2>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                If you have any complaint or dispute regarding transactions, documentation, service quality, or communication, please reach out directly to our designated Grievance Redressal Officer:
                            </p>
                            
                            <div className="grid sm:grid-cols-2 gap-4 pt-2">
                                <div className="space-y-1">
                                    <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Grievance Officer</p>
                                    <p className="font-semibold text-slate-900 dark:text-white">Hasan Merchant</p>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">AMFI Registered Distributor (ARN-347114)</p>
                                </div>
                                <div className="space-y-2">
                                    <a 
                                        href="mailto:hasanmerchant@merchantwealth.in" 
                                        className="flex items-center gap-2 text-sm text-teal-600 dark:text-teal-400 hover:underline font-medium"
                                    >
                                        <Mail className="w-4 h-4 shrink-0" />
                                        hasanmerchant@merchantwealth.in
                                    </a>
                                    <a 
                                        href="tel:+919769584066" 
                                        className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 hover:text-teal-600 font-medium"
                                    >
                                        <Phone className="w-4 h-4 shrink-0 text-teal-600" />
                                        +91 97695 84066
                                    </a>
                                    <p className="text-xs text-slate-500">Address: Mumbai, Maharashtra, India</p>
                                </div>
                            </div>
                            
                            <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
                                <strong>Expected Resolution Time:</strong> Initial acknowledgment within 24–48 business hours; complete resolution within 7–14 business days.
                            </div>
                        </div>

                        {/* Escalation Step 2 */}
                        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-teal-600 text-white font-bold text-sm">2</span>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">
                                    Level 2: Respective Mutual Fund AMC & RTA
                                </h2>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                If your concern relates directly to fund unit allotment, NAV execution, redemptions, dividend payouts, or bank mandate registrations, you may also lodge your grievance with the respective Mutual Fund AMC or its Registrar & Transfer Agent (RTA):
                            </p>
                            <div className="grid sm:grid-cols-2 gap-3 text-sm">
                                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800">
                                    <p className="font-semibold text-slate-900 dark:text-white mb-1">CAMS Grievance Portal</p>
                                    <p className="text-xs text-slate-500 mb-2">For CAMS-serviced mutual fund houses</p>
                                    <a 
                                        href="https://www.camsonline.com" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="text-xs text-teal-600 hover:underline inline-flex items-center gap-1 font-medium"
                                    >
                                        Visit CAMS <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800">
                                    <p className="font-semibold text-slate-900 dark:text-white mb-1">KFintech Investor Portal</p>
                                    <p className="text-xs text-slate-500 mb-2">For KFintech-serviced mutual fund houses</p>
                                    <a 
                                        href="https://mfs.kfintech.com" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="text-xs text-teal-600 hover:underline inline-flex items-center gap-1 font-medium"
                                    >
                                        Visit KFintech <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </div>
                        </div>

                        {/* Escalation Step 3 */}
                        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-teal-600 text-white font-bold text-sm">3</span>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">
                                    Level 3: Regulatory Redressal (SEBI SCORES & SMART ODR)
                                </h2>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                If your grievance remains unresolved within 30 days or if you are unsatisfied with the resolution provided at Level 1 or Level 2, you may escalate the grievance to the regulatory authorities:
                            </p>

                            <div className="space-y-3">
                                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800">
                                    <h3 className="font-semibold text-slate-900 dark:text-white flex items-center justify-between">
                                        <span>SEBI SCORES Portal</span>
                                        <a 
                                            href="https://scores.sebi.gov.in" 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            className="text-xs text-teal-600 hover:underline inline-flex items-center gap-1 font-medium"
                                        >
                                            scores.sebi.gov.in <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                    </h3>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                                        SEBI Complaints Redress System (SCORES) is a centralized web-based complaint redress system by SEBI. Investors can track their complaints online.
                                    </p>
                                    <p className="text-xs text-slate-500 mt-2 font-mono">
                                        SEBI Toll-Free Helpline: 1800 22 7575 / 1800 266 7575 (09:00 AM to 06:00 PM IST)
                                    </p>
                                </div>

                                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800">
                                    <h3 className="font-semibold text-slate-900 dark:text-white flex items-center justify-between">
                                        <span>SMART ODR Portal</span>
                                        <a 
                                            href="https://smartodr.in" 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            className="text-xs text-teal-600 hover:underline inline-flex items-center gap-1 font-medium"
                                        >
                                            smartodr.in <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                    </h3>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                                        Securities Market Approach for Resolution Through ODR (SMART ODR) facilitates independent conciliation and online arbitration for resolving disputes in the Indian securities market.
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </article>

            <Footer />
        </div>
    );
}
