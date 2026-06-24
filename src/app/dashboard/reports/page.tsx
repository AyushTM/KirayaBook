'use client'

import React, { useState } from 'react'
import { Download } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, PieChart, Pie, Cell
} from 'recharts'
import { Header } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/elements'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/toast'
import { formatCurrency } from '@/lib/utils'

const monthlyRevenue = [
  { month: 'Aug', rent: 82000, electricity: 11200, deposits: 33000, total: 126200 },
  { month: 'Sep', rent: 85000, electricity: 12500, deposits: 0, total: 97500 },
  { month: 'Oct', rent: 88000, electricity: 13100, deposits: 18000, total: 119100 },
  { month: 'Nov', rent: 90000, electricity: 12800, deposits: 0, total: 102800 },
  { month: 'Dec', rent: 94000, electricity: 14200, deposits: 0, total: 108200 },
  { month: 'Jan', rent: 98000, electricity: 15100, deposits: 11000, total: 124100 },
]

const tenantReport = [
  { name: 'Arjun Sharma', room: 'Room 101', rent: 7500, paid: 7500, balance: 0, status: 'paid' },
  { name: 'Priya Patel', room: 'Room 201', rent: 9000, paid: 9000, balance: 0, status: 'paid' },
  { name: 'Ravi Kumar', room: 'Room 202', rent: 9000, paid: 4000, balance: 5000, status: 'partial' },
  { name: 'Sneha Gupta', room: 'Room A1', rent: 12000, paid: 0, balance: 12000, status: 'overdue' },
  { name: 'Mohan Das', room: 'Room A2', rent: 12000, paid: 12000, balance: 0, status: 'paid' },
  { name: 'Deepak Verma', room: 'Room R01', rent: 5500, paid: 0, balance: 5500, status: 'pending' },
]

const propertyBreakdown = [
  { name: 'Shanti Niwas', value: 45000 },
  { name: 'Green Villa', value: 36000 },
  { name: 'Laxmi Residency', value: 17000 },
]

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']

const statusColor = (s: string) => {
  if (s === 'paid') return 'text-green-600'
  if (s === 'partial') return 'text-yellow-600'
  if (s === 'overdue') return 'text-red-500'
  return 'text-blue-500'
}

export default function ReportsPage() {
  const { toast } = useToast()
  const [year, setYear] = useState('2024')

  const handleExport = (type: string, format: string) => {
    toast({ title: `${type} exported as ${format}`, description: 'File download started', variant: 'success' })
  }

  const totalRevenue = monthlyRevenue.reduce((s, m) => s + m.rent + m.electricity, 0)
  const totalDeposits = monthlyRevenue.reduce((s, m) => s + m.deposits, 0)
  const avgMonthly = Math.round(monthlyRevenue.reduce((s, m) => s + m.rent, 0) / monthlyRevenue.length)

  return (
    <div>
      <Header title="Reports" subtitle="Financial and occupancy reports" />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Revenue (6 months)</p>
            <p className="text-xl font-bold">{formatCurrency(totalRevenue)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Avg Monthly Rent</p>
            <p className="text-xl font-bold">{formatCurrency(avgMonthly)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Deposits Collected</p>
            <p className="text-xl font-bold">{formatCurrency(totalDeposits)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Occupancy Rate</p>
            <p className="text-xl font-bold">85%</p>
          </CardContent></Card>
        </div>

        <Tabs defaultValue="financial">
          <div className="flex items-center justify-between mb-3">
            <TabsList>
              <TabsTrigger value="financial">Financial</TabsTrigger>
              <TabsTrigger value="tenants">Tenants</TabsTrigger>
              <TabsTrigger value="property">By Property</TabsTrigger>
            </TabsList>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <TabsContent value="financial" className="space-y-5">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Monthly Revenue Breakdown</CardTitle>
                    <CardDescription>Rent + Electricity over last 6 months</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleExport('Monthly Report', 'PDF')}>
                    <Download className="w-4 h-4" /> PDF
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${v / 1000}k`} />
                    <Tooltip formatter={(v: unknown) => formatCurrency(v as number)} />
                    <Legend />
                    <Bar dataKey="rent" name="Rent" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="electricity" name="Electricity" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="deposits" name="Deposits" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Revenue Trend</CardTitle>
                    <CardDescription>Total monthly income trend</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleExport('Revenue Trend', 'Excel')}>
                    <Download className="w-4 h-4" /> Excel
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${v / 1000}k`} />
                    <Tooltip formatter={(v: unknown) => formatCurrency(v as number)} />
                    <Line type="monotone" dataKey="total" name="Total Revenue" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Monthly Summary Table</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleExport('Summary', 'PDF')}><Download className="w-4 h-4" /> PDF</Button>
                    <Button variant="outline" size="sm" onClick={() => handleExport('Summary', 'Excel')}><Download className="w-4 h-4" /> Excel</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[hsl(var(--border))]">
                        <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Month</th>
                        <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Rent</th>
                        <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Electricity</th>
                        <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Deposits</th>
                        <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthlyRevenue.map(m => (
                        <tr key={m.month} className="border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))/30]">
                          <td className="p-4 font-medium">{m.month} 2024</td>
                          <td className="p-4 text-right">{formatCurrency(m.rent)}</td>
                          <td className="p-4 text-right">{formatCurrency(m.electricity)}</td>
                          <td className="p-4 text-right">{m.deposits > 0 ? formatCurrency(m.deposits) : '—'}</td>
                          <td className="p-4 text-right font-bold">{formatCurrency(m.total)}</td>
                        </tr>
                      ))}
                      <tr className="bg-[hsl(var(--muted))/50]">
                        <td className="p-4 font-bold">Total</td>
                        <td className="p-4 text-right font-bold">{formatCurrency(monthlyRevenue.reduce((s, m) => s + m.rent, 0))}</td>
                        <td className="p-4 text-right font-bold">{formatCurrency(monthlyRevenue.reduce((s, m) => s + m.electricity, 0))}</td>
                        <td className="p-4 text-right font-bold">{formatCurrency(totalDeposits)}</td>
                        <td className="p-4 text-right font-bold text-[hsl(var(--primary))]">{formatCurrency(monthlyRevenue.reduce((s, m) => s + m.total, 0))}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tenants" className="space-y-5">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Tenant Rent Report — January 2024</CardTitle>
                    <CardDescription>Payment status for all active tenants</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleExport('Tenant Report', 'PDF')}><Download className="w-4 h-4" /> PDF</Button>
                    <Button variant="outline" size="sm" onClick={() => handleExport('Tenant Report', 'Excel')}><Download className="w-4 h-4" /> Excel</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[hsl(var(--border))]">
                        <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Tenant</th>
                        <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Room</th>
                        <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Rent Due</th>
                        <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Paid</th>
                        <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Balance</th>
                        <th className="text-center p-4 font-semibold text-[hsl(var(--muted-foreground))]">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tenantReport.map((t, i) => (
                        <tr key={i} className="border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))/30]">
                          <td className="p-4 font-medium">{t.name}</td>
                          <td className="p-4 text-[hsl(var(--muted-foreground))]">{t.room}</td>
                          <td className="p-4 text-right">{formatCurrency(t.rent)}</td>
                          <td className="p-4 text-right text-green-600 font-medium">{formatCurrency(t.paid)}</td>
                          <td className="p-4 text-right text-red-500">{t.balance > 0 ? formatCurrency(t.balance) : '—'}</td>
                          <td className="p-4 text-center"><span className={`capitalize font-medium text-xs ${statusColor(t.status)}`}>{t.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="property" className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Revenue by Property</CardTitle>
                  <CardDescription>January 2024 collection breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie data={propertyBreakdown} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                        {propertyBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                      </Pie>
                      <Tooltip formatter={(v: unknown) => formatCurrency(v as number)} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-base">Property Summary</CardTitle></CardHeader>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[hsl(var(--border))]">
                        <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Property</th>
                        <th className="text-center p-4 font-semibold text-[hsl(var(--muted-foreground))]">Rooms</th>
                        <th className="text-center p-4 font-semibold text-[hsl(var(--muted-foreground))]">Occ.</th>
                        <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'Shanti Niwas', rooms: 8, occupied: 7, revenue: 45000 },
                        { name: 'Green Villa', rooms: 6, occupied: 5, revenue: 36000 },
                        { name: 'Laxmi Residency', rooms: 6, occupied: 5, revenue: 17000 },
                      ].map((p, i) => (
                        <tr key={i} className="border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))/30]">
                          <td className="p-4 font-medium">{p.name}</td>
                          <td className="p-4 text-center">{p.rooms}</td>
                          <td className="p-4 text-center text-green-600 font-medium">{p.occupied}</td>
                          <td className="p-4 text-right font-bold">{formatCurrency(p.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
