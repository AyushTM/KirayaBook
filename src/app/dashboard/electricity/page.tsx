'use client'

import React, { useState } from 'react'
import { Plus, Zap, Search } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Header } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label, Card, CardContent } from '@/components/ui/elements'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/toast'
import { formatCurrency, formatDate, formatMonth } from '@/lib/utils'

const schema = z.object({
  room_id: z.string().min(1, 'Room required'),
  month: z.string().min(1, 'Month required'),
  previous_reading: z.string().min(1, 'Required'),
  current_reading: z.string().min(1, 'Required'),
  unit_rate: z.string().min(1, 'Required'),
})
type FormData = z.infer<typeof schema>

const rooms = [
  { id: '1', label: 'Room 101 · Shanti Niwas', tenant: 'Arjun Sharma', rate: 8 },
  { id: '2', label: 'Room 201 · Shanti Niwas', tenant: 'Priya Patel', rate: 8 },
  { id: '3', label: 'Room 202 · Shanti Niwas', tenant: 'Ravi Kumar', rate: 8 },
  { id: '4', label: 'Room A1 · Green Villa', tenant: 'Sneha Gupta', rate: 6 },
  { id: '5', label: 'Room A2 · Green Villa', tenant: 'Mohan Das', rate: 6 },
  { id: '6', label: 'Room R01 · Laxmi Residency', tenant: 'Deepak Verma', rate: 9 },
]

const sampleRecords = [
  { id: '1', room_id: '1', room_label: 'Room 101', tenant_name: 'Arjun Sharma', month: '2024-01', previous_reading: 1240, current_reading: 1312, units_consumed: 72, unit_rate: 8, bill_amount: 576, is_paid: true, payment_date: '2024-01-08' },
  { id: '2', room_id: '2', room_label: 'Room 201', tenant_name: 'Priya Patel', month: '2024-01', previous_reading: 880, current_reading: 955, units_consumed: 75, unit_rate: 8, bill_amount: 600, is_paid: true, payment_date: '2024-01-10' },
  { id: '3', room_id: '3', room_label: 'Room 202', tenant_name: 'Ravi Kumar', month: '2024-01', previous_reading: 620, current_reading: 698, units_consumed: 78, unit_rate: 8, bill_amount: 624, is_paid: false, payment_date: undefined },
  { id: '4', room_id: '4', room_label: 'Room A1', tenant_name: 'Sneha Gupta', month: '2024-01', previous_reading: 2100, current_reading: 2218, units_consumed: 118, unit_rate: 6, bill_amount: 708, is_paid: true, payment_date: '2024-01-07' },
  { id: '5', room_id: '5', room_label: 'Room A2', tenant_name: 'Mohan Das', month: '2024-01', previous_reading: 1870, current_reading: 1985, units_consumed: 115, unit_rate: 6, bill_amount: 690, is_paid: true, payment_date: '2024-01-05' },
  { id: '6', room_id: '6', room_label: 'Room R01', tenant_name: 'Deepak Verma', month: '2024-01', previous_reading: 340, current_reading: 408, units_consumed: 68, unit_rate: 9, bill_amount: 612, is_paid: false, payment_date: undefined },
]

export default function ElectricityPage() {
  const { toast } = useToast()
  const [records, setRecords] = useState(sampleRecords)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { month: '2024-01', unit_rate: '8' }
  })

  const prev = Number(watch('previous_reading') || 0)
  const curr = Number(watch('current_reading') || 0)
  const rate = Number(watch('unit_rate') || 0)
  const units = Math.max(0, curr - prev)
  const bill = units * rate

  const onSubmit = (data: FormData) => {
    const room = rooms.find(r => r.id === data.room_id)
    const p = Number(data.previous_reading)
    const c = Number(data.current_reading)
    const r = Number(data.unit_rate)
    const u = Math.max(0, c - p)
    setRecords(prev => [...prev, {
      id: Date.now().toString(),
      room_id: data.room_id,
      room_label: room?.label.split(' · ')[0] || '',
      tenant_name: room?.tenant || '',
      month: data.month,
      previous_reading: p,
      current_reading: c,
      units_consumed: u,
      unit_rate: r,
      bill_amount: u * r,
      is_paid: false,
      payment_date: undefined,
    }])
    toast({ title: 'Electricity record added', variant: 'success' })
    setOpen(false)
    reset({ month: '2024-01', unit_rate: '8' })
  }

  const markPaid = (id: string) => {
    setRecords(prev => prev.map(r => r.id === id ? { ...r, is_paid: true, payment_date: new Date().toISOString().split('T')[0] } : r))
    toast({ title: 'Marked as paid', variant: 'success' })
  }

  const filtered = records.filter(r =>
    r.tenant_name.toLowerCase().includes(search.toLowerCase()) ||
    r.room_label.toLowerCase().includes(search.toLowerCase())
  )

  const totalBilled = records.reduce((s, r) => s + r.bill_amount, 0)
  const totalCollected = records.filter(r => r.is_paid).reduce((s, r) => s + r.bill_amount, 0)
  const totalPending = totalBilled - totalCollected

  return (
    <div>
      <Header title="Electricity" subtitle="Track meter readings and electricity bills" />
      <div className="p-6 space-y-5">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Total Billed (Jan)</p>
            <p className="text-xl font-bold">{formatCurrency(totalBilled)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Collected</p>
            <p className="text-xl font-bold text-green-600">{formatCurrency(totalCollected)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Pending</p>
            <p className="text-xl font-bold text-red-500">{formatCurrency(totalPending)}</p>
          </CardContent></Card>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <Input placeholder="Search room, tenant..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button onClick={() => { reset({ month: '2024-01', unit_rate: '8' }); setOpen(true) }}>
            <Plus className="w-4 h-4" /> Add Reading
          </Button>
        </div>

        {/* Records Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))]">
                  <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Room / Tenant</th>
                  <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Month</th>
                  <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Prev</th>
                  <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Curr</th>
                  <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Units</th>
                  <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Rate</th>
                  <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Bill</th>
                  <th className="text-center p-4 font-semibold text-[hsl(var(--muted-foreground))]">Status</th>
                  <th className="text-center p-4 font-semibold text-[hsl(var(--muted-foreground))]">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id} className="border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))/30]">
                    <td className="p-4">
                      <p className="font-medium">{r.room_label}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{r.tenant_name}</p>
                    </td>
                    <td className="p-4 text-[hsl(var(--muted-foreground))]">{formatMonth(r.month)}</td>
                    <td className="p-4 text-right">{r.previous_reading}</td>
                    <td className="p-4 text-right">{r.current_reading}</td>
                    <td className="p-4 text-right font-medium">{r.units_consumed} units</td>
                    <td className="p-4 text-right">₹{r.unit_rate}</td>
                    <td className="p-4 text-right font-bold">{formatCurrency(r.bill_amount)}</td>
                    <td className="p-4 text-center">
                      {r.is_paid
                        ? <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Paid</span>
                        : <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Unpaid</span>
                      }
                    </td>
                    <td className="p-4 text-center">
                      {!r.is_paid && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-green-600" onClick={() => markPaid(r.id)}>
                          Mark Paid
                        </Button>
                      )}
                      {r.is_paid && r.payment_date && (
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">{formatDate(r.payment_date)}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-12 text-center text-[hsl(var(--muted-foreground))]">No electricity records found</div>
            )}
          </div>
        </Card>
      </div>

      {/* Add Reading Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Electricity Reading</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Room *</Label>
              <Select onValueChange={v => {
                setValue('room_id', v)
                const room = rooms.find(r => r.id === v)
                if (room) setValue('unit_rate', String(room.rate))
              }}>
                <SelectTrigger><SelectValue placeholder="Select room" /></SelectTrigger>
                <SelectContent>
                  {rooms.map(r => <SelectItem key={r.id} value={r.id}>{r.label} — {r.tenant}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.room_id && <p className="text-xs text-red-500">{errors.room_id.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Month *</Label>
              <Input type="month" {...register('month')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Previous Reading *</Label>
                <Input type="number" placeholder="1240" {...register('previous_reading')} />
                {errors.previous_reading && <p className="text-xs text-red-500">{errors.previous_reading.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Current Reading *</Label>
                <Input type="number" placeholder="1312" {...register('current_reading')} />
                {errors.current_reading && <p className="text-xs text-red-500">{errors.current_reading.message}</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Rate per Unit (₹) *</Label>
              <Input type="number" placeholder="8" {...register('unit_rate')} />
            </div>
            {units > 0 && (
              <div className="p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[hsl(var(--muted-foreground))]">Units Consumed</span>
                  <span className="font-bold">{units} units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[hsl(var(--muted-foreground))]">Bill Amount</span>
                  <span className="font-bold text-yellow-700 dark:text-yellow-400">{formatCurrency(bill)}</span>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Save Reading</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
