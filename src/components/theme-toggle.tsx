"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ThemeToggle({
    className,
    ...props
}: React.ComponentProps<typeof Button>) {
    const { theme, setTheme } = useTheme()

    const toggleTheme = (newTheme: string) => {
        // Check if View Transitions API is supported
        if (!document.startViewTransition) {
            setTheme(newTheme)
            return
        }

        const transition = document.startViewTransition(() => {
            setTheme(newTheme)
        })

        transition.ready.then(() => {
            // Circular reveal animation
            const x = window.innerWidth
            const y = window.innerHeight // Start from bottom right roughly or center? 
            // Actually standard location of button is usually where click happened
            // But purely centering feels nicer or expanding from corner

            const radius = Math.hypot(
                Math.max(x, window.innerWidth - x),
                Math.max(y, window.innerHeight - y)
            )

            document.documentElement.animate(
                {
                    clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${radius}px at ${x}px ${y}px)`,
                    ],
                },
                {
                    duration: 500,
                    easing: "ease-in-out",
                    pseudoElement: "::view-transition-new(root)",
                }
            )
        })
    }

    // Refined toggle that detects click position for reveal
    const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
        const newTheme = theme === "dark" ? "light" : "dark"

        if (!document.startViewTransition) {
            setTheme(newTheme)
            return
        }

        const x = e.nativeEvent.clientX
        const y = e.nativeEvent.clientY

        const endRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        )

        const transition = document.startViewTransition(() => {
            setTheme(newTheme)
        })

        transition.ready.then(() => {
            const clipPath = [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
            ]
            document.documentElement.animate(
                {
                    clipPath: theme === "dark" ? [...clipPath].reverse() : clipPath,
                },
                {
                    duration: 400,
                    easing: "ease-in",
                    pseudoElement: theme === "dark" ? "::view-transition-old(root)" : "::view-transition-new(root)",
                }
            )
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
