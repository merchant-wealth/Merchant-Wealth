"use client"

import { Sun, Moon, Monitor } from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { useSidebar } from "@/components/ui/sidebar"

export function SidebarThemeSwitcher() {
    const { theme, setTheme } = useTheme()
    const { state } = useSidebar()
    const isCollapsed = state === "collapsed"

    const options = [
        { value: "light", icon: Sun, label: "Light" },
        { value: "dark", icon: Moon, label: "Dark" },
        { value: "system", icon: Monitor, label: "Auto" },
    ]

    const handleThemeChange = (newTheme: string) => {
        if (newTheme === theme) return

        if (!(document as any).startViewTransition) {
            setTheme(newTheme)
            return
        }

        (document as any).startViewTransition(() => {
            setTheme(newTheme)
        })
    }

    if (isCollapsed) {
        const activeOption = options.find(o => o.value === theme) || options[2]
        const ActiveIcon = activeOption.icon
        return (
            <div className="flex justify-center px-1 py-1">
                <button
                    onClick={() => {
                        const idx = options.findIndex(o => o.value === theme)
                        const next = options[(idx + 1) % options.length]
                        handleThemeChange(next.value)
                    }}
                    className="flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors"
                    title={`Theme: ${activeOption.label}`}
                >
                    <ActiveIcon className="h-4 w-4" />
                </button>
            </div>
        )
    }

    return (
        <div className="px-3 py-2">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Theme
            </p>
            <div className="flex items-center gap-0.5 rounded-lg bg-sidebar-accent/70 p-1">
                {options.map(({ value, icon: Icon, label }) => (
                    <button
                        key={value}
                        onClick={() => handleThemeChange(value)}
                        className={cn(
                            "flex items-center justify-center rounded-md p-2 transition-all duration-200 flex-1",
                            theme === value
                                ? "bg-background text-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground hover:bg-background/40"
                        )}
                        title={label}
                    >
                        <Icon className="h-4 w-4" />
                    </button>
                ))}
            </div>
        </div>
    )
}
