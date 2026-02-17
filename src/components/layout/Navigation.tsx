"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  // Scroll handler for Transparent -> White transition & Shrink logic
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (window.scrollY > 10) {
            setIsScrolled(true);
          } else {
            setIsScrolled(false);
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
  };

  const navItems = [
    { name: "Home", href: "/#home" },
    { name: "Services", href: "/#services" },
    { name: "Blog", href: "/blog" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <nav
      className={cn(
        "fixed z-50 transition-all duration-500 ease-in-out flex items-center justify-center",
        isScrolled
          ? "top-4 left-1/2 -translate-x-1/2 w-[95%] md:w-[85%] lg:max-w-5xl rounded-full border border-white/20 bg-white/70 backdrop-blur-xl shadow-2xl shadow-slate-200/50 h-16 ring-1 ring-black/5"
          : "top-0 left-0 w-full h-24 bg-transparent shadow-none"
      )}
    >
      <div className="w-full h-full px-4 sm:px-6 md:px-8">
        <div className="flex items-center justify-between h-full">
          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => router.push('/')}>
            <div className={cn("relative transition-all duration-300", isScrolled ? "w-8 h-8" : "w-10 h-10")}>
              <Image
                src="/images/logo.png"
                alt="Merchant Wealth Logo"
                fill
                className="object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className={cn("font-sans font-bold transition-colors", isScrolled ? "text-xl text-primary" : "text-xl text-primary")}>
                Merchant Wealth
              </span>
              <span className="text-[10px] text-muted-foreground hidden sm:block">
                AMFI Regd. Mutual Fund Distributor
              </span>
            </div>
          </div>

          {/* Desktop Navigation - Using shadcn NavigationMenu */}
          <div className="hidden md:block">
            <NavigationMenu>
              <NavigationMenuList>
                {navItems.map((item) => (
                  <NavigationMenuItem key={item.name}>
                    <NavigationMenuLink
                      asChild
                      className={cn(
                        navigationMenuTriggerStyle(),
                        "bg-transparent cursor-pointer transition-colors font-medium",
                        "hover:bg-secondary/10 hover:text-secondary focus:bg-secondary/10 focus:text-secondary", // Improved hover state
                        isScrolled ? "text-primary" : "text-primary"
                      )}
                      onClick={() => handleNavigation(item.href)}
                    >
                      <span>{item.name}</span>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Button
                  variant="default"
                  onClick={() => router.push("/dashboard")}
                  className="hidden md:flex"
                >
                  Dashboard
                </Button>
              </div>
            ) : (
              <>
                <Button
                  variant="ghost"
                  onClick={() => router.push('/auth')}
                  className={cn("text-primary hover:text-secondary hover:bg-secondary/10")}
                >
                  Sign In
                </Button>
                <Button
                  variant="default"
                  className="bg-secondary hover:bg-secondary-light text-secondary-foreground shadow-sm hover:shadow-md transition-all"
                  onClick={() => router.push('/dashboard')}
                >
                  Take Risk Profile
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={cn(
                "inline-flex items-center justify-center p-2 rounded-md focus:outline-none transition-colors",
                isScrolled ? "text-primary hover:bg-secondary/10" : "text-primary hover:bg-white/50"
              )}
            >
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-b border-border shadow-lg">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => {
                  setIsOpen(false);
                  handleNavigation(item.href);
                }}
                className="text-primary hover:text-secondary hover:bg-secondary/5 block px-3 py-2 rounded-md text-base font-medium transition-colors w-full text-left"
              >
                {item.name}
              </button>
            ))}
            <div className="pt-4 space-y-2 border-t border-border mt-2">
              {user ? (
                <>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-primary hover:text-secondary hover:bg-secondary/5"
                    onClick={() => {
                      setIsOpen(false);
                      router.push('/dashboard');
                    }}
                  >
                    Dashboard
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    className="w-full text-primary hover:text-secondary hover:bg-secondary/5"
                    onClick={() => {
                      setIsOpen(false);
                      router.push('/auth');
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="default"
                    className="w-full bg-secondary hover:bg-secondary-light text-secondary-foreground"
                    onClick={() => {
                      setIsOpen(false);
                      router.push('/dashboard');
                    }}
                  >
                    Take Risk Profile
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;