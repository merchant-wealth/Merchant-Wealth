"use client";

import * as React from "react";
import Link from "next/link";
import {
    LayoutDashboard,
    Target,
    FileText,
    LifeBuoy,
    MessageSquare,
    Users,
    Mail,
    Settings2,
    Sparkles,
    Globe,
    Home,
    Calculator,
    BookOpen,
    Command,
} from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";

import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { SidebarThemeSwitcher } from "@/components/sidebar-theme-switcher";

function AppSidebarInner({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { user, profile, isAdmin } = useAuth();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [mounted, setMounted] = React.useState(false);
    const [unreadInquiries, setUnreadInquiries] = React.useState<number>(0);

    React.useEffect(() => {
        if (isAdmin) {
            import("@/integrations/supabase/client").then(({ supabase }) => {
                supabase
                    .from("contact_submissions")
                    .select("*", { count: "exact", head: true })
                    .eq("status", "new")
                    .then(({ count }) => {
                        if (count) setUnreadInquiries(count);
                    })
                    .catch(() => {});
            });
        }
    }, [isAdmin]);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <Sidebar variant="inset" {...props}>
                <div />
            </Sidebar>
        );
    }

    const currentTab = searchParams?.get("tab") || "overview";

    const userData = {
        name: profile?.full_name || user?.user_metadata?.full_name || (isAdmin ? "Admin Master" : "Client User"),
        email: user?.email || (isAdmin ? "admin@merchantwealth.in" : "client@merchantwealth.in"),
        avatar: user?.user_metadata?.avatar_url || "/avatars/shadcn.jpg",
    };

    // Navigation items based on role
    const navMain = isAdmin
        ? [
            {
                title: "Dashboard Overview",
                url: "/admin?tab=overview",
                icon: LayoutDashboard,
                isActive: pathname === "/admin" && currentTab === "overview",
            },
            {
                title: "Blog Management",
                url: "/admin?tab=blogs",
                icon: FileText,
                isActive: (pathname === "/admin" && currentTab === "blogs") || pathname.startsWith("/admin/blogs"),
            },
            {
                title: "Client Goals",
                url: "/admin?tab=clients",
                icon: Target,
                isActive: pathname === "/admin" && currentTab === "clients",
            },
            {
                title: "Inquiries & Messages",
                url: "/admin?tab=messages",
                icon: MessageSquare,
                isActive: pathname === "/admin" && currentTab === "messages",
                badge: unreadInquiries > 0 ? unreadInquiries : undefined,
            },
            {
                title: "User Directory",
                url: "/admin?tab=users",
                icon: Users,
                isActive: pathname === "/admin" && currentTab === "users",
            },
            {
                title: "Newsletter",
                url: "/admin?tab=newsletter",
                icon: Mail,
                isActive: pathname === "/admin" && currentTab === "newsletter",
            },
            {
                title: "System Settings",
                url: "/admin?tab=settings",
                icon: Settings2,
                isActive: pathname === "/admin" && currentTab === "settings",
            },
        ]
        : [
            {
                title: "Dashboard Overview",
                url: "/dashboard",
                icon: LayoutDashboard,
                isActive: pathname === "/dashboard",
            },
            {
                title: "Financial Goals",
                url: "/dashboard/goals",
                icon: Target,
                isActive: pathname === "/dashboard/goals",
            },
            {
                title: "SIP Calculator",
                url: "/dashboard/calculator",
                icon: Calculator,
                isActive: pathname === "/dashboard/calculator",
            },
            {
                title: "Yearly Reviews",
                url: "/dashboard/reviews",
                icon: FileText,
                isActive: pathname === "/dashboard/reviews",
            },
        ];

    const projects = [
        {
            name: "Visit Homepage",
            url: "/",
            icon: Home,
            external: false,
        },
        {
            name: "Articles & Insights",
            url: "/blog",
            icon: BookOpen,
            external: false,
        },
    ];

    const secondaryItems = [
        {
            title: "Help & Support",
            url: "/contact",
            icon: LifeBuoy,
        },
    ];

    return (
        <Sidebar variant="inset" {...props}>
            <SidebarHeader className="p-3 pb-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="h-14 px-3 hover:bg-sidebar-accent/60 rounded-xl transition-all">
                            <Link href={isAdmin ? "/admin" : "/dashboard"}>
                                <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                                    <Command className="size-5" />
                                </div>
                                <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                                    <span className="truncate font-bold text-[15px] tracking-tight">Merchant Wealth</span>
                                    <span className="truncate text-xs text-muted-foreground font-medium">
                                        {isAdmin ? "Enterprise Platform" : "Client Portal"}
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent className="px-1 gap-3">
                <NavMain items={navMain} />
                <NavProjects projects={projects} />
                <NavSecondary items={secondaryItems} className="mt-auto" />
            </SidebarContent>
            <SidebarFooter className="p-3 pt-2 gap-2">
                <SidebarThemeSwitcher />
                <NavUser user={userData} />
            </SidebarFooter>
        </Sidebar>
    );
}

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
    return (
        <React.Suspense
            fallback={
                <Sidebar variant="inset" {...props}>
                    <div />
                </Sidebar>
            }
        >
            <AppSidebarInner {...props} />
        </React.Suspense>
    );
}
