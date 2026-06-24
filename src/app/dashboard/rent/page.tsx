'use client'

import React, { useState } from 'react'
import { Plus, Receipt, Search, CheckCircle, Clock, AlertTriangle, Download } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Header } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label, Card, CardContent } from '@/components/ui/elements'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useToast } from '@/components/ui/toast'
import { formatCurrency, formatDate, formatMonth, getStatusColor, generateReceiptNumber } from '@/lib/utils'

const schema = z.object({
  tenant_id: z.string().min(1),
  month: z.string().min(1),
  rent_amount: z.string().min(1),
  amount_paid: z.string().optional(),
  payment_date: z.string().optional(),
  payment_mode: z.enum(['cash', 'upi', 'bank_transfer', 'cheque']).optional(),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

type PaymentMode = 'cash' | 'upi' | 'bank_transfer' | 'cheque' | undefined
type PaymentStatus = 'paid' | 'partial' | 'pending' | 'overdue'

interface Payment {
  id: string
  tenant_id: string
  tenant_name: string
  room: string
  month: string
  rent_amount: number
  amount_paid: number
  remaining_balance: number
  payment_date: string | undefined
  payment_mode: PaymentMode
  status: PaymentStatus
  receipt_number: string
  notes?: string
}

const tenants = [
  { id: '1', name: 'Arjun Sharma', room: '101 · Shanti Niwas', rent: 7500 },
  { id: '2', name: 'Priya Patel', room: '201 · Shanti Niwas', rent: 9000 },
  { id: '3', name: 'Ravi Kumar', room: '202 · Shanti Niwas', rent: 9000 },
  { id: '4', name: 'Sneha Gupta', room: 'A1 · Green Villa', rent: 12000 },
  { id: '5', name: 'Mohan Das', room: 'A2 · Green Villa', rent: 12000 },
  { id: '6', name: 'Deepak Verma', room: 'R01 · Laxmi Residency', rent: 5500 },
]

const initialPayments: Payment[] = [
  { id: '1', tenant_id: '1', tenant_name: 'Arjun Sharma', room: '101 · Shanti Niwas', month: '2024-01', rent_amount: 7500, amount_paid: 7500, remaining_balance: 0, payment_date: '2024-01-05', payment_mode: 'upi', status: 'paid', receipt_number: 'RCP-123456-001' },
  { id: '2', tenant_id: '2', tenant_name: 'Priya Patel', room: '201 · Shanti Niwas', month: '2024-01', rent_amount: 9000, amount_paid: 9000, remaining_balance: 0, payment_date: '2024-01-08', payment_mode: 'cash', status: 'paid', receipt_number: 'RCP-123456-002' },
  { id: '3', tenant_id: '3', tenant_name: 'Ravi Kumar', room: '202 · Shanti Niwas', month: '2024-01', rent_amount: 9000, amount_paid: 4000, remaining_balance: 5000, payment_date: '2024-01-10', payment_mode: 'cash', status: 'partial', receipt_number: 'RCP-123456-003' },
  { id: '4', tenant_id: '4', tenant_name: 'Sneha Gupta', room: 'A1 · Green Villa', month: '2024-01', rent_amount: 12000, amount_paid: 0, remaining_balance: 12000, payment_date: undefined, payment_mode: undefined, status: 'overdue', receipt_number: '' },
  { id: '5', tenant_id: '5', tenant_name: 'Mohan Das', room: 'A2 · Green Villa', month: '2024-01', rent_amount: 12000, amount_paid: 12000, remaining_balance: 0, payment_date: '2024-01-03', payment_mode: 'bank_transfer', status: 'paid', receipt_number: 'RCP-123456-005' },
  { id: '6', tenant_id: '6', tenant_name: 'Deepak Verma', room: 'R01 · Laxmi Residency', month: '2024-01', rent_amount: 5500, amount_paid: 0, remaining_balance: 5500, payment_date: undefined, payment_mode: undefined, status: 'pending', receipt_number: '' },
]

const statusIcon = (status: PaymentStatus) => {
  if (status === 'paid') return <CheckCircle className="w-4 h-4 text-green-500" />
  if (status === 'partial') return <Clock className="w-4 h-4 text-yellow-500" />
  if (status === 'overdue') return <AlertTriangle className="w-4 h-4 text-red-500" />
  return <Clock className="w-4 h-4 text-blue-500" />
}

export default function RentPage() {
  const { toast } = useToast()
  const [payments, setPayments] = useState<Payment[]>(initialPayments)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')
  const [receiptData, setReceiptData] = useState<Payment | null>(null)

  const { register, handleSubmit, reset, setValue, watch } = useForm<FormData>({ resolver: zodResolver(schema) })

  const selectedTenant = tenants.find(t => t.id === watch('tenant_id'))
  const amountPaid = Number(watch('amount_paid') || 0)
  const rentAmount = selectedTenant ? selectedTenant.rent : Number(watch('rent_amount') || 0)
  const remaining = Math.max(0, rentAmount - amountPaid)
  const formStatus: PaymentStatus = amountPaid === 0 ? 'pending' : amountPaid >= rentAmount ? 'paid' : 'partial'

  const onSubmit = (data: FormData) => {
    const tenant = tenants.find(t => t.id === data.tenant_id)
    const paid = Number(data.amount_paid || 0)
    const rent = Number(data.rent_amount)
    const bal = Math.max(0, rent - paid)
    const s: PaymentStatus = paid === 0 ? 'pending' : paid >= rent ? 'paid' : 'partial'
    const newPayment: Payment = {
      id: Date.now().toString(),
      tenant_id: data.tenant_id,
      tenant_name: tenant?.name || '',
      room: tenant?.room || '',
      month: data.month,
      rent_amount: rent,
      amount_paid: paid,
      remaining_balance: bal,
      payment_date: data.payment_date || undefined,
      payment_mode: data.payment_mode,
      status: s,
      receipt_number: paid > 0 ? generateReceiptNumber() : '',
      notes: data.notes,
    }
    setPayments(prev => [...prev, newPayment])
    toast({ title: 'Payment recorded', variant: 'success' })
    setOpen(false)
    reset()
  }

  const markPaid = (id: string) => {
    setPayments(prev => prev.map(p => p.id === id ? {
      ...p,
      amount_paid: p.rent_amount,
      remaining_balance: 0,
      status: 'paid' as PaymentStatus,
      payment_date: new Date().toISOString().split('T')[0],
      receipt_number: generateReceiptNumber(),
    } : p))
    toast({ title: 'Marked as paid', variant: 'success' })
  }

  const filtered = payments.filter(p => {
    const matchSearch = p.tenant_name.toLowerCase().includes(search.toLowerCase()) || p.room.toLowerCase().includes(search.toLowerCase())
    const matchTab = tab === 'all' || p.status === tab
    return matchSearch && matchTab
  })

  const summary = {
    collected: payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount_paid, 0),
    pending: payments.filter(p => p.status !== 'paid').reduce((s, p) => s + p.remaining_balance, 0),
    overdue: payments.filter(p => p.status === 'overdue').length,
  }

  return (
    <div>
      <Header title="Rent Management" subtitle="Track rent collection and payments" />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-3 gap-4">
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Collected (Jan)</p>
            <p className="text-xl font-bold text-green-600">{formatCurrency(summary.collected)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Pending</p>
            <p className="text-xl font-bold text-yellow-600">{formatCurrency(summary.pending)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Overdue</p>
            <p className="text-xl font-bold text-red-500">{summary.overdue} tenants</p>
          </CardContent></Card>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <Input placeholder="Search tenant, room..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button onClick={() => { reset({ month: '2024-01' }); setOpen(true) }}>
            <Plus className="w-4 h-4" /> Record Payment
          </Button>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="all">All ({payments.length})</TabsTrigger>
            <TabsTrigger value="paid">Paid ({payments.filter(p => p.status === 'paid').length})</TabsTrigger>
            <TabsTrigger value="partial">Partial ({payments.filter(p => p.status === 'partial').length})</TabsTrigger>
            <TabsTrigger value="pending">Pending ({payments.filter(p => p.status === 'pending').length})</TabsTrigger>
            <TabsTrigger value="overdue">Overdue ({payments.filter(p => p.status === 'overdue').length})</TabsTrigger>
          </TabsList>
          <TabsContent value={tab}>
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[hsl(var(--border))]">
                      <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Tenant</th>
                      <th className="text-left p-4 font-semibold text-[hsl(var(--muted-foreground))]">Month</th>
                      <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Rent</th>
                      <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Paid</th>
                      <th className="text-right p-4 font-semibold text-[hsl(var(--muted-foreground))]">Balance</th>
                      <th className="text-center p-4 font-semibold text-[hsl(var(--muted-foreground))]">Status</th>
                      <th className="text-center p-4 font-semibold text-[hsl(var(--muted-foreground))]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p.id} className="border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))/30]">
                        <td className="p-4">
                          <p className="font-medium">{p.tenant_name}</p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">{p.room}</p>
                        </td>
                        <td className="p-4 text-[hsl(var(--muted-foreground))]">{formatMonth(p.month)}</td>
                        <td className="p-4 text-right font-medium">{formatCurrency(p.rent_amount)}</td>
                        <td className="p-4 text-right text-green-600 font-medium">{formatCurrency(p.amount_paid)}</td>
                        <td className="p-4 text-right text-red-500 font-medium">{p.remaining_balance > 0 ? formatCurrency(p.remaining_balance) : '—'}</td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {statusIcon(p.status)}
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(p.status)}`}>{p.status}</span>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {p.receipt_number && (
                              <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setReceiptData(p)}>
                                <Receipt className="w-3 h-3 mr-1" /> Receipt
                              </Button>
                            )}
                            {p.status !== 'paid' && (
                              <Button variant="ghost" size="sm" className="h-7 text-xs text-green-600 hover:text-green-700" onClick={() => markPaid(p.id)}>
                                Mark Paid
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && <div className="py-12 text-center text-[hsl(var(--muted-foreground))]">No payments found</div>}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Payment Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Record Rent Payment</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Tenant *</Label>
              <Select onValueChange={v => { setValue('tenant_id', v); const t = tenants.find(x => x.id === v); if (t) setValue('rent_amount', String(t.rent)) }}>
                <SelectTrigger><SelectValue placeholder="Select tenant" /></SelectTrigger>
                <SelectContent>{tenants.map(t => <SelectItem key={t.id} value={t.id}>{t.name} — {t.room}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Month *</Label>
                <Input type="month" {...register('month')} />
              </div>
              <div className="space-y-1.5">
                <Label>Rent Amount *</Label>
                <Input type="number" placeholder="Auto-filled" {...register('rent_amount')} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Amount Paid</Label>
                <Input type="number" placeholder="0" {...register('amount_paid')} />
              </div>
              <div className="space-y-1.5">
                <Label>Payment Date</Label>
                <Input type="date" {...register('payment_date')} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Payment Mode</Label>
              <Select onValueChange={v => setValue('payment_mode', v as 'cash' | 'upi' | 'bank_transfer' | 'cheque')}>
                <SelectTrigger><SelectValue placeholder="Select mode" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {amountPaid > 0 && (
              <div className="p-3 rounded-lg bg-[hsl(var(--muted))]">
                <div className="flex justify-between text-sm">
                  <span>Balance remaining</span>
                  <span className={remaining > 0 ? 'text-red-500 font-semibold' : 'text-green-600 font-semibold'}>{remaining > 0 ? formatCurrency(remaining) : 'Fully Paid ✓'}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span>Status</span>
                  <span className={`capitalize font-medium ${getStatusColor(formStatus)}`}>{formStatus}</span>
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Input placeholder="Optional notes" {...register('notes')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Record Payment</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      {receiptData && (
        <Dialog open={!!receiptData} onOpenChange={() => setReceiptData(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle>Payment Receipt</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="text-center border-b border-[hsl(var(--border))] pb-4">
                <h3 className="font-bold text-lg">KirayaBook</h3>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">Official Payment Receipt</p>
                <p className="text-xs font-mono mt-1">#{receiptData.receipt_number}</p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-[hsl(var(--muted-foreground))]">Tenant</span><span className="font-medium">{receiptData.tenant_name}</span></div>
                <div className="flex justify-between"><span className="text-[hsl(var(--muted-foreground))]">Room</span><span className="font-medium">{receiptData.room}</span></div>
                <div className="flex justify-between"><span className="text-[hsl(var(--muted-foreground))]">Month</span><span className="font-medium">{formatMonth(receiptData.month)}</span></div>
                <div className="flex justify-between"><span className="text-[hsl(var(--muted-foreground))]">Payment Date</span><span className="font-medium">{receiptData.payment_date ? formatDate(receiptData.payment_date) : '—'}</span></div>
                <div className="flex justify-between"><span className="text-[hsl(var(--muted-foreground))]">Mode</span><span className="font-medium capitalize">{receiptData.payment_mode || '—'}</span></div>
                <div className="border-t border-[hsl(var(--border))] pt-2 flex justify-between font-bold">
                  <span>Amount Paid</span>
                  <span className="text-green-600">{formatCurrency(receiptData.amount_paid)}</span>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setReceiptData(null)}>Close</Button>
                <Button onClick={() => { toast({ title: 'Receipt downloaded', variant: 'success' }); setReceiptData(null) }}>
                  <Download className="w-4 h-4" /> Download
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
