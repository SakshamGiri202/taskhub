'use client'

import { LayoutDashboard, Users, BarChart3, Settings, ChevronLeft, ChevronRight, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useState, useEffect } from 'react'
import { useSession } from "next-auth/react"

interface AppSidebarProps {
    collapsed: boolean
    setCollapsed: (collapsed: boolean) => void
    mobileOpen: boolean
    setMobileOpen: (open: boolean) => void
}

export function AppSidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: AppSidebarProps) {
    const pathname = usePathname()
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const { data: session } = useSession()

    useEffect(() => {
        setMounted(true)
    }, [])

    const sidebarItems = [
        { href: '/', label: 'All Tasks', icon: LayoutDashboard },
        { href: '/employees', label: 'Employees', icon: Users },
        { href: '/reports', label: 'Reports', icon: BarChart3 },
        { href: '/settings', label: 'Settings', icon: Settings }
    ]

    // Helper to determine if a link is active
    const isActive = (href: string) => {
        if (href === '/') return pathname === '/'
        return pathname.startsWith(href)
    }

    return (
        <>
            {/* Mobile Overlay */}
            {mobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-30"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            <aside className={`fixed left-0 top-0 h-screen z-40 bg-card border-r border-border flex flex-col transition-all duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'
                } lg:translate-x-0 lg:sticky lg:top-0 ${collapsed ? 'lg:w-16' : 'lg:w-[240px]'}`}>

                {/* Header */}
                <div className={`p-4 hidden lg:flex items-center justify-between ${collapsed ? 'px-1' : 'px-6'}`}>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                            <LayoutDashboard className="w-5 h-5 text-primary-foreground" />
                        </div>
                        {!collapsed && <span className="text-xl font-bold text-foreground">TaskHub</span>}
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setCollapsed(!collapsed)}
                        className="hidden lg:block"
                    >
                        {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                    </Button>
                </div>

                {/* Mobile Header in Sidebar */}
                <div className="lg:hidden p-4 flex items-center justify-between border-b border-border">
                    <span className="text-lg font-bold text-foreground">Menu</span>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setMobileOpen(false)}
                    >
                        <X className="w-5 h-5" />
                    </Button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-2 py-6 overflow-y-auto">
                    {sidebarItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-all min-h-[44px] ${isActive(item.href)
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:bg-accent'
                                }`}
                            title={collapsed ? item.label : ''}
                        >
                            <item.icon className="w-5 h-5 flex-shrink-0" />
                            {!collapsed && (
                                <span className="flex-1 text-left font-medium">{item.label}</span>
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Footer / Profile */}
                <div className={`p-4 border-t border-border hidden lg:block ${collapsed ? 'px-1' : 'px-4'}`}>
                    {!collapsed && (
                        <>
                            <Link
                                href="/settings"
                                className="flex items-center gap-3 mb-3 cursor-pointer hover:bg-muted/50 p-2 rounded-lg transition-colors"
                            >
                                <Avatar>
                                    <AvatarImage src={session?.user?.image || "https://api.dicebear.com/7.x/avataaars/svg?seed=Guest"} />
                                    <AvatarFallback>{session?.user?.name?.[0] || 'G'}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-foreground">{session?.user?.name || 'Guest User'}</p>
                                    <p className="text-xs text-muted-foreground">{session?.user?.email || 'Please sign in'}</p>
                                </div>
                            </Link>
                            <Separator className="mb-3" />
                        </>
                    )}
                </div>
            </aside>
        </>
    )
}

function Separator({ className }: { className?: string }) {
    return <div className={`h-[1px] w-full bg-border ${className}`} />
}
