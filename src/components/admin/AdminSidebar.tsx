"use client";

import { useEffect, useState } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, LogOut, ChevronsUpDown, LayoutDashboard, FileText, Target, Users, Settings, MessageSquare, Mail, Sparkles } from "lucide-react";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { supabase } from "@/integrations/supabase/client";

import { useRouter, usePathname, useSearchParams } from 'next/navigation';

interface AdminSidebarProps {
    activeTab?: string;
    setActiveTab?: (tab: string) => void;
}

const AdminSidebar = ({ activeTab, setActiveTab }: AdminSidebarProps) => {
    const { user, profile, signOut } = useAuth();
    const { user: adminUser, logout } = useAdminAuth();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [unreadCount, setUnreadCount] = useState(0);

    // Determine active tab: prefer prop, fallback to URL param, fallback to pathname logic
    const effectiveActiveTab = activeTab || searchParams.get('tab') || (pathname.includes('/blogs') ? 'blogs' : 'overview');

    const handleLogout = async () => {
        try { await logout(); } catch (_) {}
        try { await signOut(); } catch (_) {}
        router.push('/admin');
    };

    const handleNavigation = (id: string) => {
        if (setActiveTab) {
            setActiveTab(id);
            // If we are deep in a sub-page (like /admin/blogs/new), we might want to go back to dashboard
            if (pathname !== '/admin') {
                router.push(`/admin?tab=${id}`);
            }
        } else {
            router.push(`/admin?tab=${id}`);
        }
    };

    useEffect(() => {
        const fetchUnreadCount = async () => {
            try {
                const { count, error } = await supabase
                    .from('contact_submissions')
                    .select('*', { count: 'exact', head: true })
                    .eq('status', 'new');

                if (error) console.error("Error fetching unread count:", error);
                else setUnreadCount(count || 0);
            } catch (err) {
                console.error("Failed to fetch notification count:", err);
            }
        };

        fetchUnreadCount();

        // Subscribe to changes
        const channel = supabase
            .channel('contact_submissions_changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'contact_submissions' },
                () => {
                    fetchUnreadCount();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const navigationItems = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'blogs', label: 'Blog Management', icon: FileText },
        { id: 'clients', label: 'Client Management', icon: Target },
        { id: 'messages', label: 'Messages', icon: MessageSquare },
        { id: 'users', label: 'User Management', icon: Users },
        { id: 'newsletter', label: 'Newsletter', icon: Mail },
    ];

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="border-b p-4">
                <div className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <LayoutDashboard className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                        <span className="text-sm font-semibold">Admin Panel</span>
                        <span className="text-xs text-muted-foreground">Merchant Wealth</span>
                    </div>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Menu</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navigationItems.map((item) => (
                                <SidebarMenuItem key={item.id}>
                                    <SidebarMenuButton
                                        isActive={effectiveActiveTab === item.id}
                                        onClick={() => handleNavigation(item.id)}
                                        tooltip={item.label}
                                        className="justify-between"
                                    >
                                        <div className="flex items-center gap-2">
                                            <item.icon />
                                            <span>{item.label}</span>
                                        </div>
                                        {item.id === 'messages' && unreadCount > 0 && (
                                            <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px] shrink-0">
                                                {unreadCount}
                                            </Badge>
                                        )}
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel>System</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    isActive={effectiveActiveTab === 'settings'}
                                    onClick={() => handleNavigation('settings')}
                                    tooltip="Settings"
                                >
                                    <div className="flex items-center gap-2">
                                        <Settings />
                                        <span>Settings</span>
                                    </div>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    tooltip="Design System & UI Components"
                                >
                                    <a href="/design-system" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between w-full">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="size-4 text-secondary" />
                                            <span>Design System</span>
                                        </div>
                                        <Badge variant="secondary" className="text-[10px] py-0 px-1.5">
                                            Showcase
                                        </Badge>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t p-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size="lg"
                                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                >
                                    <Avatar className="h-8 w-8 rounded-lg">
                                        <AvatarFallback className="rounded-lg">
                                            {profile?.full_name?.substring(0, 2)?.toUpperCase() || 'AD'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                                        <span className="truncate font-semibold">{profile?.full_name || 'Admin'}</span>
                                        <span className="truncate text-xs text-muted-foreground">{user?.email || 'admin@merchantwealth.in'}</span>
                                    </div>
                                    <ChevronsUpDown className="ml-auto h-4 w-4 shrink-0 group-data-[collapsible=icon]:hidden" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                                side="bottom"
                                align="end"
                                sideOffset={4}
                            >
                                <DropdownMenuLabel className="p-0 font-normal">
                                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                        <Avatar className="h-8 w-8 rounded-lg">
                                            <AvatarFallback className="rounded-lg">
                                                {profile?.full_name?.substring(0, 2)?.toUpperCase() || 'AD'}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="grid flex-1 text-left text-sm leading-tight">
                                            <span className="truncate font-semibold">{profile?.full_name || 'Admin'}</span>
                                            <span className="truncate text-xs text-muted-foreground">{user?.email || 'admin@merchantwealth.in'}</span>
                                        </div>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                    <User className="mr-2 h-4 w-4" />
                                    Profile
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <Settings className="mr-2 h-4 w-4" />
                                    Settings
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleLogout} className="text-red-500 focus:text-red-500">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Log out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
};

export default AdminSidebar;
