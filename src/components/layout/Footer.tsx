"use client";

import { Mail, Phone, MapPin, Twitter, Linkedin, Instagram, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import dynamic from "next/dynamic";
const NewsletterPopup = dynamic(() => import("@/components/features/NewsletterPopup"), { ssr: false });
import Image from "next/image";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [isNewsletterOpen, setIsNewsletterOpen] = useState(false);

  const quickLinks = [
    { name: "Home", href: "/#home" },
    { name: "Services", href: "/#services" },

    { name: "Blog", href: "/blog" },
    { name: "Contact", href: "/#contact" },
  ];

  const services = [
    { name: "Mutual Fund Reviews", href: "/#services" },
    { name: "Goal-Based SIP Structuring", href: "/#services" },

  ];

  const legalLinks = [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Disclaimer", href: "/disclaimer" },
    { name: "Grievance Redressal", href: "/grievance" },
  ];

  const socialLinks = [
    { name: "Twitter", icon: Twitter, href: "https://x.com/merchantwealth_" },
    { name: "LinkedIn", icon: Linkedin, href: "https://www.linkedin.com/company/merchantwealthofficial/" },
    { name: "Instagram", icon: Instagram, href: "https://www.instagram.com/merchantwealth.in/" },
    { name: "YouTube", icon: Youtube, href: "https://youtube.com/@Merchantwealthofficial" },
  ];

  return (
    <footer id="newsletter" className="bg-slate-950 text-slate-200 border-t border-slate-800">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">

          {/* Brand & About - Spans 4 columns */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                <div className="relative w-6 h-6">
                  <Image
                    src="/images/logo.png"
                    alt="Merchant Wealth"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-poppins font-bold text-white tracking-tight leading-none">
                  Merchant Wealth
                </span>
                <span className="text-xs text-slate-400 mt-1">AMFI Regd.</span>
              </div>
            </div>

            <p className="text-slate-400 mb-8 leading-relaxed text-sm max-w-sm">
              Simplifying mutual funds and empowering investors with transparent financial education and mutual fund distribution services.
              Your journey to wealth creation starts here.
            </p>

            {/* Contact Information */}
            <div className="space-y-4">
              <a href="mailto:hasanmerchant@merchantwealth.in" className="flex items-center space-x-3 text-slate-400 hover:text-white transition-colors group">
                <Mail className="w-4 h-4 text-emerald-500 group-hover:text-emerald-400 transition-colors" />
                <span className="text-sm">hasanmerchant@merchantwealth.in</span>
              </a>
              <a href="tel:+919769584066" className="flex items-center space-x-3 text-slate-400 hover:text-white transition-colors group">
                <Phone className="w-4 h-4 text-emerald-500 group-hover:text-emerald-400 transition-colors" />
                <span className="text-sm">+91 97695 84066</span>
              </a>
              <div className="flex items-center space-x-3 text-slate-400 hover:text-white transition-colors group">
                <MapPin className="w-4 h-4 text-emerald-500 group-hover:text-emerald-400 transition-colors" />
                <span className="text-sm">Mumbai, Maharashtra</span>
              </div>
            </div>
          </div>

          {/* Quick Links - Spans 2 columns */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h3 className="font-poppins font-semibold text-lg mb-6 text-white">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-slate-400 hover:text-emerald-400 transition-colors duration-200 text-sm block py-1"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services - Spans 2 columns */}
          <div className="lg:col-span-2">
            <h3 className="font-poppins font-semibold text-lg mb-6 text-white">Our Services</h3>
            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service.name}>
                  <a
                    href={service.href}
                    className="text-slate-400 hover:text-emerald-400 transition-colors duration-200 text-sm block py-1"
                  >
                    {service.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter & Social - Spans 3 columns */}
          <div className="lg:col-span-3">
            <h3 className="font-poppins font-semibold text-lg mb-6 text-white">Stay Connected</h3>

            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Get weekly market insights and financial education delivered to your inbox. No spam, ever.
            </p>

            <Button
              className="mb-8 w-full"
              onClick={() => setIsNewsletterOpen(true)}
            >
              Merchant Wealth Letter
            </Button>

            {/* Social Media Links */}
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 border border-slate-700 rounded-full flex items-center justify-center hover:bg-emerald-500/20 hover:border-emerald-500/50 hover:text-emerald-400 transition-all duration-200 text-slate-400"
                  aria-label={social.name}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-slate-800 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0 text-center lg:text-left">
            {/* Copyright */}
            <div className="text-slate-500 text-sm">
              © {currentYear} Merchant Wealth. All rights reserved. <span className="text-slate-600 px-2">|</span> AMFI-Registered Mutual Fund Distributor (ARN-347114) | Name: Hasan Merchant <span className="text-slate-600 px-2">|</span> <a href="https://www.amfiindia.com/locate-your-nearest-mutual-fund-distributor-agent" target="_blank" rel="noopener noreferrer" className="underline hover:text-emerald-400">Verify on AMFI</a>
            </div>

            {/* Legal Links */}
            <div className="flex flex-wrap justify-center lg:justify-end gap-x-6 gap-y-2">
              {legalLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-slate-500 hover:text-emerald-400 transition-colors duration-200 text-sm"
                >
                  {link.name}
                </a>
              ))}
            </div>
          </div>

          {/* Regulatory Disclaimer */}
          <div className="mt-8 pt-8 border-t border-slate-800/50">
            <p className="text-slate-600 text-xs leading-relaxed text-center max-w-4xl mx-auto">
              <strong>Disclaimer:</strong> Mutual Fund investments are subject to market risks. Please read all scheme related documents carefully before investing.
              Past performance is not indicative of future returns. Merchant Wealth provides financial education and mutual fund distribution services.
              This website is for informational and educational purposes only and should not be construed as investment advice.
            </p>
          </div>
        </div>
      </div>

      <NewsletterPopup
        isOpen={isNewsletterOpen}
        onClose={() => setIsNewsletterOpen(false)}
      />
    </footer>
  );
};

export default Footer;