'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Separator } from '@/components/ui/separator'
import { useTheme } from 'next-themes'
import { LogOut } from 'lucide-react'
import { signOut, useSession } from "next-auth/react"
import { useToast } from "@/hooks/use-toast"

export default function SettingsPage() {
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const { toast } = useToast()
    const { data: session } = useSession()
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Profile state
    const [profileImage, setProfileImage] = useState<string | null>(null)
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')

    // Notification state
    const [emailNotifications, setEmailNotifications] = useState(true)
    const [pushNotifications, setPushNotifications] = useState(true)

    // Security state
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    useEffect(() => {
        setMounted(true)
        if (session?.user) {
            setName(session.user.name || '')
            setEmail(session.user.email || '')
        }
    }, [session])

    const handleLogout = () => {
        toast({
            title: "Logged out",
            description: "You have been successfully logged out.",
        })
        signOut({ callbackUrl: '/login' })
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            if (!file.type.startsWith('image/')) {
                toast({
                    title: "Invalid file type",
                    description: "Please upload an image file.",
                    variant: "destructive",
                })
                return
            }

            if (file.size > 5 * 1024 * 1024) {
                toast({
                    title: "File too large",
                    description: "Please upload an image smaller than 5MB.",
                    variant: "destructive",
                })
                return
            }

            const reader = new FileReader()
            reader.onloadend = () => {
                setProfileImage(reader.result as string)
                toast({
                    title: "Image uploaded",
                    description: "Click 'Save Changes' to update your profile.",
                })
            }
            reader.readAsDataURL(file)
        }
    }

    const handleChangeProfileClick = () => {
        fileInputRef.current?.click()
    }

    const handleSaveProfile = () => {
        // In a real app, this would make an API call to update the user profile
        toast({
            title: "Profile updated",
            description: "Your profile information has been saved successfully.",
        })
        console.log('Saving profile:', { name, email, profileImage })
    }

    const handleUpdatePassword = () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast({
                title: "Missing fields",
                description: "Please fill in all password fields.",
                variant: "destructive",
            })
            return
        }

        if (newPassword !== confirmPassword) {
            toast({
                title: "Passwords don't match",
                description: "New password and confirm password must match.",
                variant: "destructive",
            })
            return
        }

        if (newPassword.length < 8) {
            toast({
                title: "Password too short",
                description: "Password must be at least 8 characters long.",
                variant: "destructive",
            })
            return
        }

        // In a real app, this would make an API call to update the password
        toast({
            title: "Password updated",
            description: "Your password has been changed successfully.",
        })

        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
    }

    const handleEmailNotificationChange = (checked: boolean) => {
        setEmailNotifications(checked)
        toast({
            title: checked ? "Email notifications enabled" : "Email notifications disabled",
            description: checked
                ? "You will receive daily summaries and task updates via email."
                : "Email notifications have been turned off.",
        })
    }

    const handlePushNotificationChange = (checked: boolean) => {
        setPushNotifications(checked)
        toast({
            title: checked ? "Push notifications enabled" : "Push notifications disabled",
            description: checked
                ? "You will receive real-time alerts on your desktop."
                : "Push notifications have been turned off.",
        })
    }

    return (
        <div className="p-4 lg:p-8 max-w-4xl mx-auto">
            <div className="mb-6 lg:mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">Settings</h1>
                    <p className="text-muted-foreground">Manage your account preferences and application settings.</p>
                </div>
                <Button variant="destructive" onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                </Button>
            </div>

            <Tabs defaultValue="profile" className="w-full">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 lg:w-[400px]">
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="appearance">Appearance</TabsTrigger>
                    <TabsTrigger value="notifications">Notifications</TabsTrigger>
                    <TabsTrigger value="security">Security</TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Profile Information</CardTitle>
                            <p className="text-sm text-muted-foreground">Update your photo and personal details.</p>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center gap-4">
                                <Avatar className="w-20 h-20">
                                    <AvatarImage src={profileImage || session?.user?.image || "https://api.dicebear.com/7.x/avataaars/svg?seed=Admin"} />
                                    <AvatarFallback>{session?.user?.name?.[0] || 'AD'}</AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col gap-2">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                    <Button variant="outline" onClick={handleChangeProfileClick}>
                                        Change Profile Picture
                                    </Button>
                                    {profileImage && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setProfileImage(null)
                                                if (fileInputRef.current) {
                                                    fileInputRef.current.value = ''
                                                }
                                            }}
                                        >
                                            Remove
                                        </Button>
                                    )}
                                </div>
                            </div>
                            <Separator />
                            <div className="grid gap-2">
                                <Label htmlFor="name">Full Name</Label>
                                <Input
                                    id="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Role</Label>
                                <Input value="Administrator" disabled className="bg-muted" />
                            </div>
                            <Button onClick={handleSaveProfile}>Save Changes</Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="appearance" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Appearance</CardTitle>
                            <p className="text-sm text-muted-foreground">Customize the look and feel of the application.</p>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Theme Preference</Label>
                                    <p className="text-sm text-muted-foreground">Select your preferred theme (Light/Dark/System).</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {mounted && (
                                        <Select value={theme} onValueChange={(v) => {
                                            setTheme(v)
                                            toast({
                                                title: "Theme updated",
                                                description: `Theme changed to ${v}.`,
                                            })
                                        }}>
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue placeholder="Select theme" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="light">Light</SelectItem>
                                                <SelectItem value="dark">Dark</SelectItem>
                                                <SelectItem value="system">System</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="notifications" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Notifications</CardTitle>
                            <p className="text-sm text-muted-foreground">Configure how you receive alerts.</p>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Email Notifications</Label>
                                    <p className="text-sm text-muted-foreground">Receive daily summaries and task updates via email.</p>
                                </div>
                                <Switch
                                    checked={emailNotifications}
                                    onCheckedChange={handleEmailNotificationChange}
                                />
                            </div>
                            <Separator />
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Push Notifications</Label>
                                    <p className="text-sm text-muted-foreground">Receive real-time alerts on your desktop.</p>
                                </div>
                                <Switch
                                    checked={pushNotifications}
                                    onCheckedChange={handlePushNotificationChange}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="security" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Security</CardTitle>
                            <p className="text-sm text-muted-foreground">Manage your password and account security.</p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="current-password">Current Password</Label>
                                <Input
                                    id="current-password"
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="new-password">New Password</Label>
                                <Input
                                    id="new-password"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="confirm-password">Confirm Password</Label>
                                <Input
                                    id="confirm-password"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </div>
                            <Button
                                variant="destructive"
                                className="mt-2"
                                onClick={handleUpdatePassword}
                            >
                                Update Password
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
