"use client"

import * as React from "react"
import {
    CircleUser,
    ChevronsUpDown,
    LogOut,
    ShieldCheck,
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"

export function NavUser({
    user,
}: {
    user: {
        name: string
        email: string
        avatar: string
    }
}) {
    const { isMobile } = useSidebar()
    const { signOut } = useAuth()
    const router = useRouter()
    const [showLogoutDialog, setShowLogoutDialog] = React.useState(false)

    const handleSignOut = async () => {
        await signOut()
        router.push("/auth")
    }

    return (
        <>
            <SidebarMenu>
                <SidebarMenuItem>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <SidebarMenuButton
                                size="lg"
                                className="h-13 py-2 px-3 rounded-xl transition-all data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                            >
                                <Avatar className="h-9 w-9 rounded-lg border border-sidebar-border/50">
                                    <AvatarImage src={user.avatar} alt={user.name} />
                                    <AvatarFallback className="rounded-lg font-medium text-xs">{user.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                                    <span className="truncate font-semibold text-[14px]">{user.name}</span>
                                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                                </div>
                                <ChevronsUpDown className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                            </SidebarMenuButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            className="w-72 min-w-[280px] rounded-2xl bg-sidebar border border-sidebar-border shadow-2xl p-2"
                            side={isMobile ? "bottom" : "right"}
                            align="end"
                            sideOffset={8}
                        >
                            <DropdownMenuLabel className="p-2 font-normal">
                                <div className="flex items-center gap-3 text-left">
                                    <Avatar className="h-11 w-11 rounded-xl border border-sidebar-border/60 shadow-sm">
                                        <AvatarImage src={user.avatar} alt={user.name} />
                                        <AvatarFallback className="rounded-xl font-bold text-sm bg-primary/10 text-primary">
                                            {user.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left leading-tight min-w-0">
                                        <span className="truncate font-bold text-[15px] text-foreground">{user.name}</span>
                                        <span className="truncate text-xs text-muted-foreground mt-0.5">{user.email}</span>
                                    </div>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="my-1.5 bg-sidebar-border/60" />
                            <DropdownMenuGroup className="space-y-1">
                                <DropdownMenuItem
                                    className="h-11 px-3 py-2 rounded-xl text-[15px] font-medium gap-3 cursor-pointer hover:bg-sidebar-accent transition-colors"
                                    onClick={() => router.push('/dashboard/account')}
                                >
                                    <CircleUser className="size-5 text-muted-foreground" />
                                    <span>Account</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    className="h-11 px-3 py-2 rounded-xl text-[15px] font-medium gap-3 cursor-pointer hover:bg-sidebar-accent transition-colors"
                                    onClick={() => router.push('/dashboard/account/security')}
                                >
                                    <ShieldCheck className="size-5 text-muted-foreground" />
                                    <span>Security</span>
                                </DropdownMenuItem>
                                <div className="flex items-center justify-between h-11 px-3 py-2 rounded-xl text-[15px] font-medium">
                                    <div className="flex items-center gap-3">
                                        <span className="text-muted-foreground text-sm font-medium">Theme</span>
                                    </div>
                                    <ThemeToggle className="h-7 w-7" />
                                </div>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator className="my-1.5 bg-sidebar-border/60" />
                            <DropdownMenuItem
                                onSelect={() => setShowLogoutDialog(true)}
                                className="h-11 px-3 py-2 rounded-xl text-[15px] font-medium gap-3 cursor-pointer text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive transition-colors"
                            >
                                <LogOut className="size-5 text-destructive" />
                                <span>Log out</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </SidebarMenuItem>
            </SidebarMenu>

            {/* Logout Confirmation Modal */}
            <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
                <AlertDialogContent className="max-w-[420px] rounded-2xl p-6 border-border/80 shadow-2xl">
                    <AlertDialogHeader className="space-y-3">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mx-auto sm:mx-0">
                            <LogOut className="size-6" />
                        </div>
                        <div>
                            <AlertDialogTitle className="text-xl font-bold tracking-tight">
                                Log out of Merchant Wealth?
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                                Are you sure you want to sign out? You will need to log in again with your credentials to access your dashboard.
                            </AlertDialogDescription>
                        </div>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-6 gap-2 sm:gap-3">
                        <AlertDialogCancel className="h-11 px-5 rounded-xl text-sm font-medium border-border/80 hover:bg-accent cursor-pointer">
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleSignOut}
                            className="h-11 px-5 rounded-xl text-sm font-semibold bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-sm cursor-pointer"
                        >
                            Log Out
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
