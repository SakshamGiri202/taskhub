'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { AppSidebar } from './AppSidebar'
import { Menu, LayoutDashboard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const pathname = usePathname()

    // Hide sidebar on auth pages
    const isAuthPage = pathname === '/login' || pathname === '/register'

    if (isAuthPage) {
        return <>{children}</>
    }

    return (
        <div className="flex min-h-screen w-full bg-background">
            {/* Mobile Header Bar */}
            <div className="lg:hidden fixed top-0 left-0 right-0 bg-card border-b border-border z-30 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden"
                        >
                            <Menu className="w-5 h-5" />
                        </Button>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                                <LayoutDashboard className="w-5 h-5 text-primary-foreground" />
                            </div>
                            <span className="text-lg font-bold text-foreground">TaskHub</span>
                        </div>
                    </div>
                    <Avatar>
                        <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" />
                        <AvatarFallback>AD</AvatarFallback>
                    </Avatar>
                </div>
            </div>

            <AppSidebar
                collapsed={sidebarCollapsed}
                setCollapsed={setSidebarCollapsed}
                mobileOpen={sidebarOpen}
                setMobileOpen={setSidebarOpen}
            />

            <main className={`flex-1 pt-16 lg:pt-0 transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-0'}`}>
                {children}
            </main>
        </div>
    )
}
