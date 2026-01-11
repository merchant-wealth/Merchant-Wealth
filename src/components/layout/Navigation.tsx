import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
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
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavigation = (href: string) => {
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
    setIsOpen(false);
  };

  const navItems = [
    { name: "Home", href: "/#home" },
    { name: "Services", href: "/#services" },
    { name: "Blog", href: "/blog" },
    { name: "Contact", href: "/#contact" },
  ];

  return (
    <motion.header
      className="fixed left-0 right-0 z-50 flex justify-center items-start pt-0" // Centering container
      style={{ pointerEvents: 'none' }} // Let clicks pass through the container areas
    >
      <motion.nav
        layout
        initial={{ width: "100%", borderRadius: 0, y: 0, backgroundColor: "rgba(255, 255, 255, 0)" }}
        animate={{
          width: isScrolled ? "85%" : "100%",
          maxWidth: isScrolled ? "1024px" : "100%",
          borderRadius: isScrolled ? "9999px" : "0px",
          y: isScrolled ? 20 : 0,
          backgroundColor: isScrolled ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 255, 255, 0)",
          backdropFilter: isScrolled ? "blur(12px)" : "blur(0px)",
          border: isScrolled ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid rgba(255, 255, 255, 0)",
          boxShadow: isScrolled
            ? "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)"
            : "none"
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="pointer-events-auto h-16 md:h-20 flex items-center justify-between px-4 sm:px-6 lg:px-8 overflow-hidden"
      >
        {/* Logo */}
        <div
          className="flex items-center space-x-3 cursor-pointer group flex-shrink-0"
          onClick={() => router.push('/')}
        >
          <div className="relative w-8 h-8 md:w-10 md:h-10 transition-transform duration-300 group-hover:scale-110">
            <Image
              src="/images/logo.png"
              alt="Merchant Wealth Logo"
              fill
              className="object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg md:text-xl text-primary tracking-tight">
              Merchant Wealth
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center justify-center flex-1">
          <NavigationMenu>
            <NavigationMenuList className="gap-1">
              {navItems.map((item) => (
                <NavigationMenuItem key={item.name}>
                  <NavigationMenuLink
                    onClick={() => handleNavigation(item.href)}
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "bg-transparent cursor-pointer font-medium text-sm lg:text-base",
                      "text-primary/80 hover:text-primary hover:bg-primary/5 transition-colors"
                    )}
                  >
                    {item.name}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Desktop Auth */}
        <div className="hidden md:flex items-center space-x-3 flex-shrink-0">
          {user ? (
            <Button
              variant="default"
              onClick={() => router.push("/dashboard")}
              className="bg-primary text-white hover:bg-primary/90 rounded-full px-6"
            >
              Dashboard
            </Button>
          ) : (
            <>
              <Button
                variant="ghost"
                onClick={() => router.push('/auth')}
                className="text-primary hover:text-primary/80 hover:bg-primary/5 rounded-full"
              >
                Sign In
              </Button>
              <Button
                variant="default"
                className="bg-secondary hover:bg-secondary/90 text-white rounded-full px-6 shadow-sm hover:shadow-md transition-all"
                onClick={() => router.push('/risk-assessment')}
              >
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 -mr-2 text-primary hover:bg-primary/5 rounded-full transition-colors"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu Dropdown (AnimatePresence for smooth entry/exit) */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="absolute top-16 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 shadow-xl md:hidden overflow-hidden"
            >
              <div className="px-4 py-6 space-y-4">
                {navItems.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => handleNavigation(item.href)}
                    className="block w-full text-left px-4 py-3 rounded-lg text-lg font-medium text-primary hover:bg-primary/5 transition-colors"
                  >
                    {item.name}
                  </button>
                ))}
                <div className="h-px bg-slate-100 my-4" />
                <div className="space-y-3 px-2">
                  {user ? (
                    <Button
                      className="w-full justify-center rounded-xl py-6 text-lg"
                      onClick={() => { setIsOpen(false); router.push('/dashboard'); }}
                    >
                      Dashboard
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        className="w-full justify-center rounded-xl py-6 text-lg border-primary/20"
                        onClick={() => { setIsOpen(false); router.push('/auth'); }}
                      >
                        Sign In
                      </Button>
                      <Button
                        className="w-full justify-center rounded-xl py-6 text-lg bg-secondary text-white hover:bg-secondary/90"
                        onClick={() => { setIsOpen(false); router.push('/risk-assessment'); }}
                      >
                        Start Risk Profile
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </motion.header>
  );
};

export default Navigation;