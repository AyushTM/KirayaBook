'use client'

import React, { useEffect, useState } from 'react'
import { Building2, DoorOpen, Users, Receipt, TrendingUp, AlertCircle, Zap, Home } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts'
import { Header } from '@/components/dashboard/header'
import { StatsCard } from '@/components/dashboard/stats-card'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Badge } from '@/components/ui/elements'
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']

// Sample data for demo
const monthlyData = [
  { month: 'Jan', rent: 85000, electricity: 12000 },
  { month: 'Feb', rent: 92000, electricity: 13500 },
  { month: 'Mar', rent: 88000, electricity: 11000 },
  { month: 'Apr', rent: 95000, electricity: 14200 },
  { month: 'May', rent: 91000, electricity: 13800 },
  { month: 'Jun', rent: 98000, electricity: 15100 },
]

const occupancyData = [
  { name: 'Occupied', value: 17 },
  { name: 'Vacant', value: 3 },
]

export default function DashboardPage() {
  const [user, setUser] = useState<{ email?: string; user_metadata?: { full_name?: string } } | null>(null)
  const [stats, setStats] = useState({
    total_properties: 3,
    total_rooms: 20,
    occupied_rooms: 17,
    vacant_rooms: 3,
    total_tenants: 12,
    monthly_rent_collected: 98000,
    pending_rent: 24500,
    electricity_revenue: 15100,
    overdue_count: 2,
  })
  const [recentPayments] = useState([
    { id: '1', tenant_name: 'Arjun Sharma', amount: 8500, date: '2024-01-15', status: 'paid', room: '101' },
    { id: '2', tenant_name: 'Priya Patel', amount: 7000, date: '2024-01-14', status: 'paid', room: '205' },
    { id: '3', tenant_name: 'Ravi Kumar', amount: 4000, date: '2024-01-12', status: 'partial', room: '302' },
    { id: '4', tenant_name: 'Sneha Gupta', amount: 9500, date: '2024-01-10', status: 'overdue', room: '108' },
    { id: '5', tenant_name: 'Mohan Das', amount: 6500, date: '2024-01-09', status: 'paid', room: '203' },
  ])

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
  }, [])

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Landlord'
  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div>
      <Header title={`${greeting()}, ${userName}!`} subtitle={`Today is ${formatDate(new Date())}`} />

      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatsCard
            title="Properties"
            value={stats.total_properties}
            icon={Building2}
            iconBg="bg-blue-50 dark:bg-blue-900/20"
            iconColor="text-blue-600"
          />
          <StatsCard
            title="Total Rooms"
            value={stats.total_rooms}
            icon={DoorOpen}
            iconBg="bg-purple-50 dark:bg-purple-900/20"
            iconColor="text-purple-600"
          />
          <StatsCard
            title="Occupied"
            value={`${stats.occupied_rooms}/${stats.total_rooms}`}
            icon={Home}
            iconBg="bg-green-50 dark:bg-green-900/20"
            iconColor="text-green-600"
            subtitle={`${stats.vacant_rooms} vacant`}
          />
          <StatsCard
            title="Tenants"
            value={stats.total_tenants}
            icon={Users}
            iconBg="bg-orange-50 dark:bg-orange-900/20"
            iconColor="text-orange-600"
          />
        </div>

        {/* Revenue Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatsCard
            title="Rent Collected (Jun)"
            value={formatCurrency(stats.monthly_rent_collected)}
            icon={Receipt}
            iconBg="bg-green-50 dark:bg-green-900/20"
            iconColor="text-green-600"
            trend={{ value: 7, label: 'vs last month' }}
          />
          <StatsCard
            title="Pending Rent"
            value={formatCurrency(stats.pending_rent)}
            icon={AlertCircle}
            iconBg="bg-red-50 dark:bg-red-900/20"
            iconColor="text-red-500"
            subtitle={`${stats.overdue_count} overdue`}
          />
          <StatsCard
            title="Electricity Revenue"
            value={formatCurrency(stats.electricity_revenue)}
            icon={Zap}
            iconBg="bg-yellow-50 dark:bg-yellow-900/20"
            iconColor="text-yellow-600"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Monthly Revenue Trend</CardTitle>
              <CardDescription>Rent + Electricity over last 6 months</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${v/1000}k`} />
                  <Tooltip formatter={(v: unknown) => formatCurrency(v as number)} />
                  <Legend />
                  <Bar dataKey="rent" name="Rent" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="electricity" name="Electricity" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Occupancy Donut */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Occupancy Rate</CardTitle>
              <CardDescription>{Math.round(stats.occupied_rooms / stats.total_rooms * 100)}% occupied</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={occupancyData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {occupancyData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Payments */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Payments</CardTitle>
            <CardDescription>Latest rent transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentPayments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between py-2 border-b border-[hsl(var(--border))] last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[hsl(var(--muted))] flex items-center justify-center text-sm font-semibold">
                      {payment.tenant_name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{payment.tenant_name}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Room {payment.room} · {formatDate(payment.date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-semibold">{formatCurrency(payment.amount)}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(payment.status)}`}>
                      {payment.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
