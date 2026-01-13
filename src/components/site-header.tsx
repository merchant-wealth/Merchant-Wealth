'use client';
import React from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MenuToggleIcon } from '@/components/ui/menu-toggle-icon';
import { ArrowRight } from 'lucide-react';
import { useScroll } from '@/hooks/use-scroll';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export function SiteHeader() {
    const [open, setOpen] = React.useState(false);
    const scrolled = useScroll(10);
    const router = useRouter();
    const { user } = useAuth();

    const links = [
        {
            label: 'Home',
            href: '/#home',
        },
        {
            label: 'Services',
            href: '/#services',
        },
        {
            label: 'Blog',
            href: '/blog',
        },
        {
            label: 'Contact',
            href: '/contact',
        }
    ];

    React.useEffect(() => {
        if (open) {
            // Disable scroll
            document.body.style.overflow = 'hidden';
        } else {
            // Re-enable scroll
            document.body.style.overflow = '';
        }

        // Cleanup when component unmounts (important for Next.js)
        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    const handleNavigation = (href: string) => {
        if (href.startsWith('/#')) {
            const hash = href.substring(1);
            if (window.location.pathname !== '/') {
                router.push('/' + hash);
            } else {
                const element = document.querySelector(hash);
                element?.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            router.push(href);
        }
        setOpen(false);
    };

    return (
        <header
            className={cn(
                'fixed top-0 left-0 right-0 z-50 mx-auto w-full border-b border-transparent bg-transparent transition-[width,padding,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[width,background-color,padding]',
                {
                    'bg-background/95 supports-[backdrop-filter]:bg-background/50 border-border backdrop-blur-lg md:top-4 md:max-w-4xl md:rounded-full md:shadow-lg':
                        scrolled && !open,
                    'bg-background/90': open,
                },
            )}
        >
            <nav
                className={cn(
                    'flex h-14 w-full items-center justify-between px-4 md:h-16 md:transition-all md:duration-300 md:ease-[cubic-bezier(0.16,1,0.3,1)] mx-auto',
                    {
                        'md:px-6': scrolled,
                    },
                )}
            >
                {/* Left: Logo */}
                <div className="flex items-center justify-start flex-1" onClick={() => router.push('/')}>
                    <div className="flex items-center gap-2 cursor-pointer">
                        <div className="relative w-7 h-7 md:w-8 md:h-8">
                            <Image src="/images/logo.png" alt="Merchant Wealth" fill className="object-contain" priority />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-poppins font-bold text-lg leading-none text-primary">Merchant Wealth</span>
                            <span className="text-[10px] text-muted-foreground hidden sm:block">AMFI Regd. Mutual Fund Distributor</span>
                        </div>
                    </div>
                </div>

                {/* Center: Menu Links */}
                <div className="hidden items-center justify-center gap-2 md:flex flex-1">
                    {links.map((link, i) => (
                        <a
                            key={i}
                            className={cn(
                                buttonVariants({ variant: 'ghost' }),
                                "cursor-pointer hover:bg-secondary/10 hover:text-secondary rounded-full"
                            )}
                            onClick={(e) => { e.preventDefault(); handleNavigation(link.href); }}
                            href={link.href}
                        >
                            {link.label}
                        </a>
                    ))}
                </div>

                {/* Right: Sign In Button / Dashboard & Mobile Toggle */}
                <div className="flex items-center justify-end flex-1 gap-2">
                    <Button
                        variant="expandIcon"
                        Icon={() => <ArrowRight className="w-4 h-4" />}
                        iconPlacement="right"
                        onClick={() => router.push(user ? '/dashboard' : '/auth')}
                        className="hidden md:flex min-w-[100px]"
                    >
                        {user ? "Dashboard" : "Sign In"}
                    </Button>
                    <Button size="icon" variant="outline" onClick={() => setOpen(!open)} className="md:hidden">
                        <MenuToggleIcon open={open} className="size-4" duration={300} />
                    </Button>
                </div>
            </nav>

            {/* Mobile Menu Overlay */}
            <div
                className={cn(
                    'bg-background/90 fixed top-14 right-0 bottom-0 left-0 z-50 flex flex-col overflow-hidden border-y md:hidden',
                    open ? 'block' : 'hidden',
                )}
            >
                <div
                    data-slot={open ? 'open' : 'closed'}
                    className={cn(
                        'data-[slot=open]:animate-in data-[slot=open]:zoom-in-95 data-[slot=closed]:animate-out data-[slot=closed]:zoom-out-95 ease-out',
                        'flex h-full w-full flex-col justify-between gap-y-2 p-4',
                    )}
                >
                    <div className="grid gap-y-2">
                        {links.map((link) => (
                            <a
                                key={link.label}
                                className={buttonVariants({
                                    variant: 'ghost',
                                    className: 'justify-start',
                                })}
                                href={link.href}
                                onClick={(e) => { e.preventDefault(); handleNavigation(link.href); }}
                            >
                                {link.label}
                            </a>
                        ))}
                    </div>
                    <div className="flex flex-col gap-2">
                        <Button variant="outline" className="w-full" onClick={() => router.push('/auth')}>
                            Sign In
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    );
}
