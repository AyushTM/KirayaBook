'use client'

import React, { useState } from 'react'
import { Bell, AlertTriangle, CheckCircle, DoorOpen, Receipt, Users, Check, Trash2 } from 'lucide-react'
import { Header } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/elements'
import { useToast } from '@/components/ui/toast'
import { formatDate, cn } from '@/lib/utils'

type NotifType = 'overdue' | 'payment_received' | 'vacant_room' | 'rent_due' | 'new_tenant'

interface Notif {
  id: string
  title: string
  message: string
  type: NotifType
  is_read: boolean
  created_at: string
}

const sampleNotifications: Notif[] = [
  { id: '1', title: 'Rent Overdue', message: 'Sneha Gupta (Room A1) has not paid rent for January. Balance: ₹12,000', type: 'overdue', is_read: false, created_at: '2024-01-16' },
  { id: '2', title: 'Partial Payment Received', message: 'Ravi Kumar paid ₹4,000 (balance ₹5,000 remaining) for January rent.', type: 'payment_received', is_read: false, created_at: '2024-01-10' },
  { id: '3', title: 'Room Vacant', message: 'Room 102 in Shanti Niwas is vacant. Consider listing it for new tenants.', type: 'vacant_room', is_read: false, created_at: '2024-01-09' },
  { id: '4', title: 'Rent Due Reminder', message: 'Deepak Verma (Room R01) rent of ₹5,500 is due. Due date: 10th January.', type: 'rent_due', is_read: true, created_at: '2024-01-08' },
  { id: '5', title: 'Payment Received', message: 'Arjun Sharma paid ₹7,500 for January rent. Marked as Paid.', type: 'payment_received', is_read: true, created_at: '2024-01-05' },
  { id: '6', title: 'New Tenant Added', message: 'Deepak Verma joined Room R01 at Laxmi Residency on 1 January 2024.', type: 'new_tenant', is_read: true, created_at: '2024-01-01' },
  { id: '7', title: 'Payment Received', message: 'Mohan Das paid ₹12,000 for January rent via Bank Transfer.', type: 'payment_received', is_read: true, created_at: '2024-01-03' },
  { id: '8', title: 'Rent Due Reminder', message: 'Monthly rent dues approaching for 6 tenants. Due date: 10th January.', type: 'rent_due', is_read: true, created_at: '2024-01-01' },
]

const typeConfig: Record<NotifType, { icon: React.ElementType; color: string; bg: string }> = {
  overdue: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
  payment_received: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
  vacant_room: { icon: DoorOpen, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
  rent_due: { icon: Receipt, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  new_tenant: { icon: Users, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
}

export default function NotificationsPage() {
  const { toast } = useToast()
  const [notifications, setNotifications] = useState(sampleNotifications)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const markRead = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  const markAllRead = () => { setNotifications(prev => prev.map(n => ({ ...n, is_read: true }))); toast({ title: 'All notifications marked as read', variant: 'success' }) }
  const deleteNotif = (id: string) => setNotifications(prev => prev.filter(n => n.id !== id))
  const clearAll = () => { setNotifications([]); toast({ title: 'All notifications cleared' }) }

  const unreadCount = notifications.filter(n => !n.is_read).length
  const displayed = filter === 'unread' ? notifications.filter(n => !n.is_read) : notifications

  return (
    <div>
      <Header title="Notifications" subtitle="Stay on top of rent, payments, and activity" />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')}>All ({notifications.length})</Button>
            <Button variant={filter === 'unread' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('unread')}>Unread ({unreadCount})</Button>
          </div>
          <div className="flex gap-2">
            {unreadCount > 0 && <Button variant="outline" size="sm" onClick={markAllRead}><Check className="w-4 h-4" /> Mark all read</Button>}
            {notifications.length > 0 && <Button variant="outline" size="sm" onClick={clearAll} className="text-red-500 hover:text-red-600"><Trash2 className="w-4 h-4" /> Clear all</Button>}
          </div>
        </div>

        <div className="space-y-2">
          {displayed.map(notif => {
            const cfg = typeConfig[notif.type]
            const Icon = cfg.icon
            return (
              <Card key={notif.id} className={cn('transition-all hover:shadow-sm', !notif.is_read && 'border-blue-200 bg-blue-50/30 dark:border-blue-800 dark:bg-blue-900/5')}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', cfg.bg)}>
                      <Icon className={cn('w-4 h-4', cfg.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold">
                            {notif.title}
                            {!notif.is_read && <span className="ml-2 inline-block w-2 h-2 rounded-full bg-[hsl(var(--primary))] align-middle" />}
                          </p>
                          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">{notif.message}</p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1.5">{formatDate(notif.created_at)}</p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {!notif.is_read && <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => markRead(notif.id)}><Check className="w-3.5 h-3.5" /></Button>}
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-[hsl(var(--muted-foreground))] hover:text-red-500" onClick={() => deleteNotif(notif.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          {displayed.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-14 h-14 rounded-full bg-[hsl(var(--muted))] flex items-center justify-center mb-4">
                <Bell className="w-7 h-7 text-[hsl(var(--muted-foreground))]" />
              </div>
              <h3 className="font-semibold text-lg mb-1">{filter === 'unread' ? "No unread notifications" : "No notifications"}</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">{filter === 'unread' ? "You're all caught up!" : 'Notifications will appear here'}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
