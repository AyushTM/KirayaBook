'use client'

import React, { useState } from 'react'
import { Plus, Shield, Search, ArrowDownLeft } from 'lucide-react'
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
import { formatCurrency, formatDate } from '@/lib/utils'

const refundSchema = z.object({
  deposit_id: z.string().min(1),
  refund_amount: z.string().min(1, 'Amount required'),
  refund_date: z.string().min(1, 'Date required'),
  notes: z.string().optional(),
})
type RefundData = z.infer<typeof refundSchema>

const sampleDeposits = [
  { id: '1', tenant_name: 'Arjun Sharma', room: 'Room 101 · Shanti Niwas', amount_collected: 15000, amount_refunded: 0, remaining_amount: 15000, collection_date: '2023-06-01', status: 'held' },
  { id: '2', tenant_name: 'Priya Patel', room: 'Room 201 · Shanti Niwas', amount_collected: 18000, amount_refunded: 0, remaining_amount: 18000, collection_date: '2023-08-15', status: 'held' },
  { id: '3', tenant_name: 'Ravi Kumar', room: 'Room 202 · Shanti Niwas', amount_collected: 18000, amount_refunded: 0, remaining_amount: 18000, collection_date: '2023-09-01', status: 'held' },
  { id: '4', tenant_name: 'Sneha Gupta', room: 'Room A1 · Green Villa', amount_collected: 24000, amount_refunded: 0, remaining_amount: 24000, collection_date: '2023-05-20', status: 'held' },
  { id: '5', tenant_name: 'Mohan Das', room: 'Room A2 · Green Villa', amount_collected: 24000, amount_refunded: 0, remaining_amount: 24000, collection_date: '2023-07-10', status: 'held' },
  { id: '6', tenant_name: 'Deepak Verma', room: 'Room R01 · Laxmi Residency', amount_collected: 11000, amount_refunded: 0, remaining_amount: 11000, collection_date: '2024-01-01', status: 'held' },
  { id: '7', tenant_name: 'Kavita Singh (Vacated)', room: 'Room R02 · Laxmi Residency', amount_collected: 11000, amount_refunded: 10500, remaining_amount: 500, collection_date: '2023-03-01', status: 'partial_refund' },
]

export default function DepositsPage() {
  const { toast } = useToast()
  const [deposits, setDeposits] = useState(sampleDeposits)
  const [refundOpen, setRefundOpen] = useState(false)
  const [search, setSearch] = useState('')

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<RefundData>({
    resolver: zodResolver(refundSchema),
  })

  const onRefund = (data: RefundData) => {
    const refundAmt = Number(data.refund_amount)
    setDeposits(prev => prev.map(d => {
      if (d.id === data.deposit_id) {
        const newRefunded = d.amount_refunded + refundAmt
        const newRemaining = Math.max(0, d.amount_collected - newRefunded)
        return {
          ...d,
          amount_refunded: newRefunded,
          remaining_amount: newRemaining,
          status: newRemaining === 0 ? 'fully_refunded' : 'partial_refund',
        }
      }
      return d
    }))
    toast({ title: `Refund of ${formatCurrency(refundAmt)} processed`, variant: 'success' })
    setRefundOpen(false)
    reset()
  }

  const filtered = deposits.filter(d =>
    d.tenant_name.toLowerCase().includes(search.toLowerCase()) ||
    d.room.toLowerCase().includes(search.toLowerCase())
  )

  const totalHeld = deposits.reduce((s, d) => s + d.remaining_amount, 0)
  const totalCollected = deposits.reduce((s, d) => s + d.amount_collected, 0)
  const totalRefunded = deposits.reduce((s, d) => s + d.amount_refunded, 0)

  const statusBadge = (status: string) => {
    if (status === 'held') return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Held</span>
    if (status === 'partial_refund') return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">Partial Refund</span>
    return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Fully Refunded</span>
  }

  return (
    <div>
      <Header title="Security Deposits" subtitle="Track deposits collected and refunds" />
      <div className="p-6 space-y-5">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Total Collected</p>
            <p className="text-xl font-bold">{formatCurrency(totalCollected)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Currently Held</p>
            <p className="text-xl font-bold text-blue-600">{formatCurrency(totalHeld)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Total Refunded</p>
            <p className="text-xl font-bold text-green-600">{formatCurrency(totalRefunded)}</p>
          </CardContent></Card>
        </div>

        {/* Search */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <Input placeholder="Search tenant, room..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button onClick={() => { reset(); setRefundOpen(true) }}>
            <ArrowDownLeft className="w-4 h-4" /> Process Refund
          </Button>
        </div>

        {/* Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))]">
                  <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Tenant</th>
                  <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Collected On</th>
                  <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Deposit</th>
                  <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Refunded</th>
                  <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Held</th>
                  <th className="text-center p-4 font-semibold text-[hsl(var(--muted-foreground))]">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(d => (
                  <tr key={d.id} className="border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))/30]">
                    <td className="p-4">
                      <p className="font-medium">{d.tenant_name}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{d.room}</p>
                    </td>
                    <td className="p-4 text-[hsl(var(--muted-foreground))]">{formatDate(d.collection_date)}</td>
                    <td className="p-4 text-right font-medium">{formatCurrency(d.amount_collected)}</td>
                    <td className="p-4 text-right text-green-600">{d.amount_refunded > 0 ? formatCurrency(d.amount_refunded) : '—'}</td>
                    <td className="p-4 text-right font-bold text-blue-600">{formatCurrency(d.remaining_amount)}</td>
                    <td className="p-4 text-center">{statusBadge(d.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-12 text-center text-[hsl(var(--muted-foreground))]">No deposit records found</div>
            )}
          </div>
        </Card>
      </div>

      {/* Refund Dialog */}
      <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Process Deposit Refund</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onRefund)} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Tenant *</Label>
              <Select onValueChange={v => setValue('deposit_id', v)}>
                <SelectTrigger><SelectValue placeholder="Select tenant" /></SelectTrigger>
                <SelectContent>
                  {deposits.filter(d => d.remaining_amount > 0).map(d => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.tenant_name} — {formatCurrency(d.remaining_amount)} held
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Refund Amount (₹) *</Label>
                <Input type="number" placeholder="15000" {...register('refund_amount')} />
                {errors.refund_amount && <p className="text-xs text-red-500">{errors.refund_amount.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Refund Date *</Label>
                <Input type="date" {...register('refund_date')} defaultValue={new Date().toISOString().split('T')[0]} />
                {errors.refund_date && <p className="text-xs text-red-500">{errors.refund_date.message}</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Input placeholder="Reason or notes" {...register('notes')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRefundOpen(false)}>Cancel</Button>
              <Button type="submit">Process Refund</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
