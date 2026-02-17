"use client"

import * as React from "react"
import {
    Frame,
    LifeBuoy,
    Send,
    LayoutDashboard,
    Target,
    RefreshCw,
    FileText,
    TrendingUp,
    Moon,
    Sun,
} from "lucide-react"

import Image from "next/image"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar"
import { useAuth } from "@/contexts/AuthContext"
import { SidebarThemeSwitcher } from "@/components/sidebar-theme-switcher"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { user } = useAuth();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <Sidebar collapsible="icon" variant="inset" {...props}><div /></Sidebar>; // Return empty sidebar to maintain layout
    }

    // Dynamic User Data
    const userData = {
        name: user?.user_metadata?.full_name || "Client",
        email: user?.email || "client@merchantwealth.com",
        avatar: user?.user_metadata?.avatar_url || "",
    };

    const data = {
        user: userData,
        navMain: [
            {
                title: "Dashboard",
                url: "/dashboard",
                icon: LayoutDashboard,
                isActive: true,
                items: [
                    {
                        title: "Overview",
                        url: "/dashboard",
                    },
                ],
            },
            {
                title: "Investments",
                url: "#",
                icon: TrendingUp,
                items: [
                    {
                        title: "Portfolio",
                        url: "#",
                    },
                    {
                        title: "Fund Screener",
                        url: "/dashboard/funds",
                    },
                    {
                        title: "Goals",
                        url: "/dashboard", // Currently on dashboard
                    },
                ],
            },
            {
                title: "Planning",
                url: "#",
                icon: Target,
                items: [
                    {
                        title: "Risk Profile",
                        url: "/dashboard",
                    },
                    {
                        title: "Recommendations",
                        url: "/dashboard",
                    },
                ],
            },
            {
                title: "Reports",
                url: "#",
                icon: FileText,
                items: [
                    {
                        title: "Yearly Reviews",
                        url: "/dashboard",
                    },
                ],
            },
        ],
        navSecondary: [
            {
                title: "Support",
                url: "#",
                icon: LifeBuoy,
            },
            {
                title: "Feedback",
                url: "#",
                icon: Send,
            },
        ],
        projects: [
            {
                name: "Update Risk Profile",
                url: "/dashboard",
                icon: RefreshCw,
            },
            {
                name: "View Reports",
                url: "/dashboard",
                icon: Frame,
            },
        ],
    }

    return (
        <Sidebar collapsible="icon" variant="inset" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <a href="#">
                                <div className="flex aspect-square size-8 items-center justify-center rounded-[10px] bg-white overflow-hidden text-sidebar-primary-foreground relative">
                                    <Image src="/images/logo.png" alt="Merchant Wealth" fill className="object-contain p-1" />
                                </div>
                                <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                                    <span className="truncate font-medium">Merchant Wealth</span>
                                    <span className="truncate text-xs">AMFI Regd. Mutual Fund Distributor</span>
                                </div>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={data.navMain} />
                <NavProjects projects={data.projects} />
                <NavSecondary items={data.navSecondary} className="mt-auto" />
            </SidebarContent>
            <SidebarFooter>
                <SidebarThemeSwitcher />
                <NavUser user={data.user} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
