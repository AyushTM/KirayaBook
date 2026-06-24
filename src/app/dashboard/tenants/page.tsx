'use client'

import React, { useState } from 'react'
import { Plus, Users, Edit, Trash2, MoreVertical, Search, Phone, Mail, Calendar } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Header } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label, Card, CardContent, Separator, Textarea } from '@/components/ui/elements'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useToast } from '@/components/ui/toast'
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils'

const schema = z.object({
  full_name: z.string().min(2, 'Name required'),
  phone: z.string().min(10, 'Valid phone required'),
  email: z.string().email().optional().or(z.literal('')),
  room_id: z.string().min(1, 'Room required'),
  monthly_rent: z.string().min(1, 'Rent required'),
  security_deposit: z.string().min(1, 'Deposit required'),
  joining_date: z.string().min(1, 'Date required'),
  permanent_address: z.string().optional(),
  id_proof_number: z.string().optional(),
  emergency_contact: z.string().optional(),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const rooms = [
  { id: '1', label: 'Shanti Niwas - Room 101' },
  { id: '2', label: 'Shanti Niwas - Room 102' },
  { id: '3', label: 'Shanti Niwas - Room 201' },
  { id: '4', label: 'Green Villa - Room A1' },
  { id: '5', label: 'Green Villa - Room A2' },
  { id: '6', label: 'Laxmi Residency - Room R01' },
]

const sampleTenants = [
  { id: '1', full_name: 'Arjun Sharma', phone: '9876543210', email: 'arjun@email.com', room_id: '1', room_label: 'Shanti Niwas · Room 101', monthly_rent: 7500, security_deposit: 15000, joining_date: '2023-06-01', status: 'active', permanent_address: 'Village Sehore, MP', id_proof_number: 'AABPS1234C', emergency_contact: '9876543211', notes: '' },
  { id: '2', full_name: 'Priya Patel', phone: '9765432109', email: 'priya@email.com', room_id: '3', room_label: 'Shanti Niwas · Room 201', monthly_rent: 9000, security_deposit: 18000, joining_date: '2023-08-15', status: 'active', permanent_address: '', id_proof_number: 'BCCPP5678D', emergency_contact: '', notes: 'Preferred morning checkout' },
  { id: '3', full_name: 'Ravi Kumar', phone: '9654321098', email: '', room_id: '2', room_label: 'Shanti Niwas · Room 201', monthly_rent: 9000, security_deposit: 18000, joining_date: '2023-09-01', status: 'active', permanent_address: 'Sagar, MP', id_proof_number: '', emergency_contact: '9654321099', notes: '' },
  { id: '4', full_name: 'Sneha Gupta', phone: '9543210987', email: 'sneha@email.com', room_id: '4', room_label: 'Green Villa · Room A1', monthly_rent: 12000, security_deposit: 24000, joining_date: '2023-05-20', status: 'active', permanent_address: 'Indore, MP', id_proof_number: 'CDDQG9012E', emergency_contact: '9543210988', notes: '' },
  { id: '5', full_name: 'Mohan Das', phone: '9432109876', email: '', room_id: '5', room_label: 'Green Villa · Room A2', monthly_rent: 12000, security_deposit: 24000, joining_date: '2023-07-10', status: 'active', permanent_address: '', id_proof_number: '', emergency_contact: '', notes: '' },
  { id: '6', full_name: 'Deepak Verma', phone: '9321098765', email: 'deepak@email.com', room_id: '6', room_label: 'Laxmi Residency · Room R01', monthly_rent: 5500, security_deposit: 11000, joining_date: '2024-01-01', status: 'active', permanent_address: 'Katni, MP', id_proof_number: '', emergency_contact: '', notes: 'Student' },
]

export default function TenantsPage() {
  const { toast } = useToast()
  const [tenants, setTenants] = useState(sampleTenants)
  const [open, setOpen] = useState(false)
  const [editItem, setEditItem] = useState<typeof sampleTenants[0] | null>(null)
  const [search, setSearch] = useState('')
  const [viewTenant, setViewTenant] = useState<typeof sampleTenants[0] | null>(null)

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const openAdd = () => { setEditItem(null); reset(); setOpen(true) }
  const openEdit = (t: typeof sampleTenants[0]) => {
    setEditItem(t)
    reset({ ...t, monthly_rent: String(t.monthly_rent), security_deposit: String(t.security_deposit) })
    setOpen(true)
  }

  const onSubmit = (data: FormData) => {
    const roomLabel = rooms.find(r => r.id === data.room_id)?.label || ''
    if (editItem) {
      setTenants(prev => prev.map(t => t.id === editItem.id ? {
        ...t, ...data, monthly_rent: Number(data.monthly_rent), security_deposit: Number(data.security_deposit), room_label: roomLabel,
      } : t))
      toast({ title: 'Tenant updated', variant: 'success' })
    } else {
      setTenants(prev => [...prev, {
        ...data, id: Date.now().toString(), monthly_rent: Number(data.monthly_rent), security_deposit: Number(data.security_deposit),
        room_label: roomLabel, status: 'active', email: data.email || '', permanent_address: data.permanent_address || '',
        id_proof_number: data.id_proof_number || '', emergency_contact: data.emergency_contact || '', notes: data.notes || '',
      }])
      toast({ title: 'Tenant added', variant: 'success' })
    }
    setOpen(false)
  }

  const handleDelete = (id: string) => {
    setTenants(prev => prev.filter(t => t.id !== id))
    toast({ title: 'Tenant removed', variant: 'destructive' })
  }

  const filtered = tenants.filter(t =>
    t.full_name.toLowerCase().includes(search.toLowerCase()) ||
    t.phone.includes(search) ||
    t.room_label.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <Header title="Tenants" subtitle="Manage all tenant profiles" />
      <div className="p-6">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <Input placeholder="Search by name, phone, room..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button onClick={openAdd}><Plus className="w-4 h-4" /> Add Tenant</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(t => (
            <Card key={t.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setViewTenant(t)}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center text-white font-bold text-sm">
                      {t.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{t.full_name}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{t.room_label}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-7 w-7"><MoreVertical className="w-3.5 h-3.5" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={e => { e.stopPropagation(); openEdit(t) }}><Edit className="w-4 h-4 mr-2" /> Edit</DropdownMenuItem>
                      <DropdownMenuItem onClick={e => { e.stopPropagation(); handleDelete(t.id) }} className="text-red-600"><Trash2 className="w-4 h-4 mr-2" /> Remove</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
                    <Phone className="w-3.5 h-3.5" /> {t.phone}
                  </div>
                  {t.email && <div className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
                    <Mail className="w-3.5 h-3.5" /> {t.email}
                  </div>}
                  <div className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
                    <Calendar className="w-3.5 h-3.5" /> Since {formatDate(t.joining_date)}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-[hsl(var(--border))]">
                  <div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Rent</p>
                    <p className="font-semibold text-sm">{formatCurrency(t.monthly_rent)}/mo</p>
                  </div>
                  <div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Deposit</p>
                    <p className="font-semibold text-sm">{formatCurrency(t.security_deposit)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(t.status)}`}>{t.status}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="w-12 h-12 text-[hsl(var(--muted-foreground))] mb-4" />
            <h3 className="font-semibold mb-1">No tenants found</h3>
            <Button onClick={openAdd} className="mt-2"><Plus className="w-4 h-4" /> Add Tenant</Button>
          </div>
        )}
      </div>

      {/* View Tenant Dialog */}
      {viewTenant && (
        <Dialog open={!!viewTenant} onOpenChange={() => setViewTenant(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Tenant Profile</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center text-white font-bold text-xl">
                  {viewTenant.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{viewTenant.full_name}</h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">{viewTenant.room_label}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(viewTenant.status)}`}>{viewTenant.status}</span>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-[hsl(var(--muted-foreground))]">Phone</p><p className="font-medium">{viewTenant.phone}</p></div>
                {viewTenant.email && <div><p className="text-[hsl(var(--muted-foreground))]">Email</p><p className="font-medium">{viewTenant.email}</p></div>}
                <div><p className="text-[hsl(var(--muted-foreground))]">Joined</p><p className="font-medium">{formatDate(viewTenant.joining_date)}</p></div>
                <div><p className="text-[hsl(var(--muted-foreground))]">Monthly Rent</p><p className="font-medium">{formatCurrency(viewTenant.monthly_rent)}</p></div>
                <div><p className="text-[hsl(var(--muted-foreground))]">Security Deposit</p><p className="font-medium">{formatCurrency(viewTenant.security_deposit)}</p></div>
                {viewTenant.id_proof_number && <div><p className="text-[hsl(var(--muted-foreground))]">ID Proof</p><p className="font-medium">{viewTenant.id_proof_number}</p></div>}
                {viewTenant.emergency_contact && <div><p className="text-[hsl(var(--muted-foreground))]">Emergency</p><p className="font-medium">{viewTenant.emergency_contact}</p></div>}
                {viewTenant.permanent_address && <div className="col-span-2"><p className="text-[hsl(var(--muted-foreground))]">Address</p><p className="font-medium">{viewTenant.permanent_address}</p></div>}
                {viewTenant.notes && <div className="col-span-2"><p className="text-[hsl(var(--muted-foreground))]">Notes</p><p className="font-medium">{viewTenant.notes}</p></div>}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setViewTenant(null)}>Close</Button>
                <Button onClick={() => { setViewTenant(null); openEdit(viewTenant) }}>Edit Tenant</Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Tenant' : 'Add New Tenant'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2 max-h-[60vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5 col-span-2">
                <Label>Full Name *</Label>
                <Input placeholder="Arjun Sharma" {...register('full_name')} />
                {errors.full_name && <p className="text-xs text-red-500">{errors.full_name.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Phone *</Label>
                <Input placeholder="9876543210" {...register('phone')} />
                {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" placeholder="tenant@email.com" {...register('email')} />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Assign Room *</Label>
                <Select defaultValue={editItem?.room_id} onValueChange={v => setValue('room_id', v)}>
                  <SelectTrigger><SelectValue placeholder="Select room" /></SelectTrigger>
                  <SelectContent>
                    {rooms.map(r => <SelectItem key={r.id} value={r.id}>{r.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Monthly Rent (₹) *</Label>
                <Input type="number" placeholder="7500" {...register('monthly_rent')} />
                {errors.monthly_rent && <p className="text-xs text-red-500">{errors.monthly_rent.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Security Deposit (₹) *</Label>
                <Input type="number" placeholder="15000" {...register('security_deposit')} />
              </div>
              <div className="space-y-1.5">
                <Label>Joining Date *</Label>
                <Input type="date" {...register('joining_date')} />
                {errors.joining_date && <p className="text-xs text-red-500">{errors.joining_date.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>ID Proof Number</Label>
                <Input placeholder="Aadhaar / PAN" {...register('id_proof_number')} />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Permanent Address</Label>
                <Input placeholder="Hometown address" {...register('permanent_address')} />
              </div>
              <div className="space-y-1.5">
                <Label>Emergency Contact</Label>
                <Input placeholder="Contact number" {...register('emergency_contact')} />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Notes</Label>
                <Textarea placeholder="Any notes..." {...register('notes')} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">{editItem ? 'Update' : 'Add Tenant'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
