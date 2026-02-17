"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"

export function ThemeToggle({
    className,
    ...props
}: React.ComponentProps<typeof Button>) {
    const { theme, setTheme } = useTheme()

    // Smooth crossfade toggle
    const handleToggle = () => {
        const newTheme = theme === "dark" ? "light" : "dark"

        if (!(document as any).startViewTransition) {
            setTheme(newTheme)
            return
        }

        (document as any).startViewTransition(() => {
            setTheme(newTheme)
        })
    }

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={handleToggle}
            className={className}
            {...props}
        >
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
}
