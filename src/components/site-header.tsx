'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowRight, Menu, ChevronDown, Calculator, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SiteHeader() {
    const router = useRouter();
    const pathname = usePathname();
    const { user } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        let lastScrollY = window.scrollY;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY > 20) {
                setIsScrolled(true);
                // Scrolling UP: reveal header
                if (currentScrollY < lastScrollY) {
                    setIsVisible(true);
                }
                // Scrolling DOWN: hide header
                else if (currentScrollY > lastScrollY + 5) {
                    setIsVisible(false);
                }
            } else {
                // At top of page: always visible and transparent
                setIsScrolled(false);
                setIsVisible(true);
            }

            lastScrollY = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleNavClick = (href: string) => {
        setMobileOpen(false);
        if (href.startsWith('/#')) {
            const hash = href.substring(1);
            if (pathname !== '/') {
                router.push('/' + hash);
            } else {
                const element = document.querySelector(hash);
                element?.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            router.push(href);
        }
    };

    return (
        <header
            className={cn(
                "fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ease-in-out",
                isVisible || mobileOpen ? "translate-y-0" : "-translate-y-full",
                isScrolled
                    ? "border-b border-border/50 bg-background/85 backdrop-blur-md shadow-xs supports-[backdrop-filter]:bg-background/70"
                    : "border-b border-transparent bg-transparent"
            )}
        >
            <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* Brand Logo */}
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="relative w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
                        <Image
                            src="/images/logo.png"
                            alt="Merchant Wealth Logo"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-poppins font-bold text-lg leading-tight text-slate-900 group-hover:text-emerald-600 transition-colors">
                            Merchant Wealth
                        </span>
                        <span className="text-[10px] font-medium text-slate-500 leading-tight">
                            AMFI Regd. Mutual Fund Distributor
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation Links */}
                <nav className="hidden md:flex items-center gap-1 lg:gap-1.5">
                    <button
                        type="button"
                        onClick={() => handleNavClick('/#home')}
                        className={cn(
                            "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer",
                            pathname === '/' ? "text-emerald-700 bg-emerald-50" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                        )}
                    >
                        Home
                    </button>

                    <button
                        type="button"
                        onClick={() => handleNavClick('/#services')}
                        className="px-3.5 py-1.5 rounded-full text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-colors cursor-pointer"
                    >
                        Services
                    </button>

                    {/* Tools Dropdown Menu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className={cn(
                                    "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer flex items-center gap-1 outline-none",
                                    pathname?.includes('/calculator')
                                        ? "text-emerald-700 bg-emerald-50"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                                )}
                            >
                                <span>Tools</span>
                                <ChevronDown className="size-3.5 text-slate-400 group-data-[state=open]:rotate-180 transition-transform" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-64 p-2 rounded-2xl bg-card border-border/70 shadow-xl">
                            <DropdownMenuItem asChild className="rounded-xl p-2.5 cursor-pointer focus:bg-emerald-50/70 focus:text-emerald-900">
                                <Link href="/calculator" className="flex items-start gap-3 w-full">
                                    <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                                        <Calculator className="size-4.5" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-semibold text-xs text-foreground">SIP Calculator</div>
                                        <div className="text-[11px] text-muted-foreground mt-0.5 leading-tight">
                                            Calculate returns on monthly SIP & lumpsum investments
                                        </div>
                                    </div>
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Articles Link (Redirects to Blog Library) */}
                    <Link
                        href="/blog"
                        className={cn(
                            "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer",
                            pathname?.startsWith('/blog') || pathname === '/articles'
                                ? "text-emerald-700 bg-emerald-50"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                        )}
                    >
                        Articles
                    </Link>

                    <Link
                        href="/contact"
                        className={cn(
                            "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer",
                            pathname === '/contact'
                                ? "text-emerald-700 bg-emerald-50"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                        )}
                    >
                        Contact
                    </Link>
                </nav>

                {/* Right Action Buttons */}
                <div className="flex items-center gap-2">
                    {user ? (
                        <Button
                            variant="shimmer"
                            size="sm"
                            onClick={() => router.push('/dashboard')}
                            className="hidden sm:inline-flex items-center gap-1.5"
                        >
                            <span>Dashboard</span>
                            <ArrowRight className="size-4" />
                        </Button>
                    ) : (
                        <div className="hidden sm:flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.push('/auth')}
                            >
                                Sign In
                            </Button>
                            <Button
                                variant="shimmer"
                                size="sm"
                                onClick={() => router.push('/auth?view=signup')}
                            >
                                Get Started
                            </Button>
                        </div>
                    )}

                    {/* Mobile Navigation Sheet */}
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="md:hidden"
                                aria-label="Open mobile menu"
                            >
                                <Menu className="w-5 h-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[300px] sm:w-[350px] p-6 flex flex-col justify-between">
                            <div className="space-y-6">
                                <SheetHeader className="text-left pb-4 border-b border-border/50">
                                    <div className="flex items-center gap-2.5">
                                        <div className="relative w-7 h-7">
                                            <Image src="/images/logo.png" alt="Merchant Wealth" fill className="object-contain" />
                                        </div>
                                        <div>
                                            <SheetTitle className="text-base font-bold text-foreground">
                                                Merchant Wealth
                                            </SheetTitle>
                                            <p className="text-[11px] text-muted-foreground">
                                                AMFI Regd. ARN-347114
                                            </p>
                                        </div>
                                    </div>
                                </SheetHeader>

                                <nav className="flex flex-col space-y-1">
                                    <button
                                        type="button"
                                        onClick={() => handleNavClick('/#home')}
                                        className="px-3 py-2.5 text-left rounded-lg text-base font-medium text-foreground hover:text-primary hover:bg-muted transition-colors"
                                    >
                                        Home
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleNavClick('/#services')}
                                        className="px-3 py-2.5 text-left rounded-lg text-base font-medium text-foreground hover:text-primary hover:bg-muted transition-colors"
                                    >
                                        Services
                                    </button>

                                    {/* Mobile Tools Section */}
                                    <div className="pt-2 pb-1">
                                        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 block mb-1">
                                          Financial Tools
                                        </span>
                                        <Link
                                            href="/calculator"
                                            onClick={() => setMobileOpen(false)}
                                            className="px-3 py-2 rounded-xl text-sm font-medium text-foreground hover:bg-muted flex items-center gap-2.5 transition-colors"
                                        >
                                            <Calculator className="size-4 text-emerald-600" />
                                            <span>SIP Calculator</span>
                                        </Link>
                                    </div>

                                    {/* Mobile Articles Link */}
                                    <Link
                                        href="/blog"
                                        onClick={() => setMobileOpen(false)}
                                        className="px-3 py-2.5 rounded-lg text-base font-medium text-foreground hover:text-primary hover:bg-muted transition-colors"
                                    >
                                        Articles
                                    </Link>

                                    <Link
                                        href="/contact"
                                        onClick={() => setMobileOpen(false)}
                                        className="px-3 py-2.5 rounded-lg text-base font-medium text-foreground hover:text-primary hover:bg-muted transition-colors"
                                    >
                                        Contact
                                    </Link>
                                </nav>
                            </div>

                            <div className="pt-6 border-t border-border/50 flex flex-col gap-2">
                                {user ? (
                                    <Button
                                        variant="shimmer"
                                        className="w-full"
                                        onClick={() => {
                                            setMobileOpen(false);
                                            router.push('/dashboard');
                                        }}
                                    >
                                        Dashboard <ArrowRight className="ml-2 size-4" />
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            variant="shimmer"
                                            className="w-full"
                                            onClick={() => {
                                                setMobileOpen(false);
                                                router.push('/auth?view=signup');
                                            }}
                                        >
                                            Get Started <ArrowRight className="ml-2 size-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            className="w-full"
                                            onClick={() => {
                                                setMobileOpen(false);
                                                router.push('/auth');
                                            }}
                                        >
                                            Sign In
                                        </Button>
                                    </>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
