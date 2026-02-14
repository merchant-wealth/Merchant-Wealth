import React from 'react';
import { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
    title: 'Grievance Redressal | Merchant Wealth',
    description: 'Grievance Redressal mechanism for Merchant Wealth.',
};

export default function GrievanceRedressal() {
    return (
        <div className="min-h-screen bg-background font-sans selection:bg-teal-500/30">
            <SiteHeader />

            <article className="pt-24 pb-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto mb-10 text-center md:text-left">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
                            Grievance Redressal
                        </h1>
                        <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-light">
                            We are committed to addressing user concerns in a fair and timely manner.
                        </p>
                    </div>

                    <div className="max-w-3xl mx-auto">
                        <div className="prose prose-lg prose-slate dark:prose-invert max-w-none 
                prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-900 dark:prose-headings:text-white
                prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-p:leading-8 
                prose-a:text-teal-600 prose-a:no-underline hover:prose-a:underline
                prose-li:text-slate-600 dark:prose-li:text-slate-300">

                            <section>
                                <h2>Grievance Officer</h2>
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 not-prose mb-8">
                                    <div className="space-y-2">
                                        <p className="m-0 text-slate-700 dark:text-slate-300"><span className="font-semibold text-slate-900 dark:text-white">Name:</span> Hasan Merchant</p>
                                        <p className="m-0 text-slate-700 dark:text-slate-300"><span className="font-semibold text-slate-900 dark:text-white">Designation:</span> Founder, Merchant Wealth</p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2>Contact Details</h2>
                                <div className="not-prose mt-4 mb-8">
                                    <span className="font-semibold text-slate-900 dark:text-white">Email: </span>
                                    <a
                                        href="mailto:hasantmerchant@merchantwealth.in"
                                        className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                                    >
                                        hasantmerchant@merchantwealth.in
                                    </a>
                                </div>
                            </section>

                            <section>
                                <h2>Response Timeline</h2>
                                <p>
                                    We aim to respond to all queries and grievances within 24–48 business hours.
                                </p>
                                <p>
                                    If you are not satisfied with the response, you may write to us again for further review.
                                </p>
                            </section>

                            <section className="pt-8 mt-8 border-t border-slate-200 dark:border-slate-800">
                                <p className="text-slate-500 dark:text-slate-400 italic">
                                    We value your trust and continuously strive to improve our services and transparency.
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
