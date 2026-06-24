'use client'

import React, { useState, useEffect } from 'react'
import { User, Bell, Shield, Palette, Save, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Header } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label, Card, CardContent, CardHeader, CardTitle, CardDescription, Separator } from '@/components/ui/elements'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useToast } from '@/components/ui/toast'
import { createClient } from '@/lib/supabase/client'

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  business_name: z.string().optional(),
  city: z.string().optional(),
})
type ProfileData = z.infer<typeof profileSchema>

const passwordSchema = z.object({
  current_password: z.string().min(6),
  new_password: z.string().min(8, 'Min 8 characters'),
  confirm_password: z.string(),
}).refine(d => d.new_password === d.confirm_password, { message: 'Passwords do not match', path: ['confirm_password'] })
type PasswordData = z.infer<typeof passwordSchema>

export default function SettingsPage() {
  const { toast } = useToast()
  const [user, setUser] = useState<{ email?: string; user_metadata?: Record<string, string> } | null>(null)
  const [saving, setSaving] = useState(false)
  const [notifications, setNotifications] = useState({
    rent_due: true, overdue: true, payment_received: true, vacant_room: true, new_tenant: false,
  })

  const { register: regProfile, handleSubmit: handleProfile, reset: resetProfile, formState: { errors: pErr } } = useForm<ProfileData>({ resolver: zodResolver(profileSchema) })
  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErr } } = useForm<PasswordData>({ resolver: zodResolver(passwordSchema) })

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) resetProfile({ full_name: user.user_metadata?.full_name || '', email: user.email || '', phone: user.user_metadata?.phone || '', business_name: user.user_metadata?.business_name || '', city: user.user_metadata?.city || '' })
    })
  }, [resetProfile])

  const onSaveProfile = async (data: ProfileData) => {
    setSaving(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ data: { full_name: data.full_name, phone: data.phone, business_name: data.business_name, city: data.city } })
    setSaving(false)
    if (error) toast({ title: 'Error', description: error.message, variant: 'destructive' })
    else toast({ title: 'Profile updated', variant: 'success' })
  }

  const onChangePwd = async (data: PasswordData) => {
    setSaving(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: data.new_password })
    setSaving(false)
    if (error) toast({ title: 'Error', description: error.message, variant: 'destructive' })
    else { toast({ title: 'Password changed', variant: 'success' }); resetPwd() }
  }

  const notifLabels: Record<string, string> = {
    rent_due: 'Upcoming rent due reminders',
    overdue: 'Overdue rent alerts',
    payment_received: 'Payment received confirmations',
    vacant_room: 'Vacant room reminders',
    new_tenant: 'New tenant added',
  }

  return (
    <div>
      <Header title="Settings" subtitle="Manage your account and preferences" />
      <div className="p-6 max-w-3xl">
        <Tabs defaultValue="profile">
          <TabsList className="mb-6">
            <TabsTrigger value="profile"><User className="w-4 h-4 mr-1.5" />Profile</TabsTrigger>
            <TabsTrigger value="security"><Shield className="w-4 h-4 mr-1.5" />Security</TabsTrigger>
            <TabsTrigger value="notifications"><Bell className="w-4 h-4 mr-1.5" />Notifications</TabsTrigger>
            <TabsTrigger value="appearance"><Palette className="w-4 h-4 mr-1.5" />Appearance</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader><CardTitle>Profile Information</CardTitle><CardDescription>Update your name and contact details</CardDescription></CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[hsl(var(--border))]">
                  <div className="w-16 h-16 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center text-white text-xl font-bold">
                    {(user?.user_metadata?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{user?.user_metadata?.full_name || 'Landlord'}</p>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">{user?.email}</p>
                  </div>
                </div>
                <form onSubmit={handleProfile(onSaveProfile)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Full Name *</Label>
                      <Input placeholder="Rajesh Kumar" {...regProfile('full_name')} />
                      {pErr.full_name && <p className="text-xs text-red-500">{pErr.full_name.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label>Email</Label>
                      <Input type="email" {...regProfile('email')} disabled />
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Email cannot be changed here</p>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Phone</Label>
                      <Input placeholder="9876543210" {...regProfile('phone')} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Business Name</Label>
                      <Input placeholder="Sharma Properties" {...regProfile('business_name')} />
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <Label>City</Label>
                      <Input placeholder="Bhopal" {...regProfile('city')} />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button type="submit" disabled={saving}>
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <Card>
              <CardHeader><CardTitle>Change Password</CardTitle><CardDescription>Use a strong password of at least 8 characters</CardDescription></CardHeader>
              <CardContent>
                <form onSubmit={handlePwd(onChangePwd)} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Current Password</Label>
                    <Input type="password" placeholder="Current password" {...regPwd('current_password')} />
                    {pwdErr.current_password && <p className="text-xs text-red-500">{pwdErr.current_password.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label>New Password</Label>
                    <Input type="password" placeholder="Minimum 8 characters" {...regPwd('new_password')} />
                    {pwdErr.new_password && <p className="text-xs text-red-500">{pwdErr.new_password.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label>Confirm New Password</Label>
                    <Input type="password" placeholder="Repeat new password" {...regPwd('confirm_password')} />
                    {pwdErr.confirm_password && <p className="text-xs text-red-500">{pwdErr.confirm_password.message}</p>}
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button type="submit" disabled={saving}>
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                      {saving ? 'Updating...' : 'Update Password'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
            <Card className="mt-4">
              <CardHeader><CardTitle className="text-base text-red-600">Danger Zone</CardTitle><CardDescription>Irreversible actions</CardDescription></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Delete Account</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Permanently delete your account and all data</p>
                  </div>
                  <Button variant="destructive" size="sm" onClick={() => toast({ title: 'Contact support to delete account', variant: 'destructive' })}>Delete Account</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader><CardTitle>Notification Preferences</CardTitle><CardDescription>Choose which notifications you want</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(notifications).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between py-2 border-b border-[hsl(var(--border))] last:border-0">
                    <p className="text-sm font-medium">{notifLabels[key]}</p>
                    <button
                      type="button"
                      onClick={() => setNotifications(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? 'bg-[hsl(var(--primary))]' : 'bg-[hsl(var(--muted))]'}`}
                    >
                      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                ))}
                <div className="flex justify-end pt-2">
                  <Button onClick={() => toast({ title: 'Preferences saved', variant: 'success' })}>
                    <Save className="w-4 h-4" /> Save Preferences
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appearance">
            <Card>
              <CardHeader><CardTitle>Appearance</CardTitle><CardDescription>Customize how KirayaBook looks</CardDescription></CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <p className="font-medium text-sm mb-3">Theme</p>
                  <div className="grid grid-cols-3 gap-3">
                    {[['Light', '☀️'], ['Dark', '🌙'], ['System', '💻']].map(([theme, icon]) => (
                      <button
                        key={theme}
                        type="button"
                        onClick={() => {
                          if (theme === 'Dark') document.documentElement.classList.add('dark')
                          else document.documentElement.classList.remove('dark')
                          toast({ title: `${theme} theme applied` })
                        }}
                        className="border-2 rounded-lg p-3 text-sm font-medium hover:border-[hsl(var(--primary))] transition-colors border-[hsl(var(--border))]"
                      >
                        {icon} {theme}
                      </button>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="font-medium text-sm mb-1">Currency</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2">Currently set to Indian Rupee (₹)</p>
                  <Input value="₹ INR — Indian Rupee" disabled className="max-w-xs" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
