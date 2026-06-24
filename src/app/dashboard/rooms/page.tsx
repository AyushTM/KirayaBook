'use client'

import React, { useState } from 'react'
import { Plus, DoorOpen, Edit, Trash2, MoreVertical, Search, Filter } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Header } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label, Card, CardContent, Badge, Separator } from '@/components/ui/elements'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useToast } from '@/components/ui/toast'
import { formatCurrency, getStatusColor } from '@/lib/utils'

const schema = z.object({
  room_number: z.string().min(1, 'Room number required'),
  floor_number: z.string().optional(),
  monthly_rent: z.string().min(1, 'Rent required'),
  electricity_rate: z.string().min(1, 'Rate required'),
  status: z.enum(['occupied', 'vacant', 'maintenance']),
  property_id: z.string().min(1, 'Property required'),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const properties = [
  { id: '1', name: 'Shanti Niwas' },
  { id: '2', name: 'Green Villa Apartments' },
  { id: '3', name: 'Laxmi Residency' },
]

const sampleRooms = [
  { id: '1', room_number: '101', floor_number: 1, monthly_rent: 7500, electricity_rate: 8, status: 'occupied', property_id: '1', property_name: 'Shanti Niwas', tenant_name: 'Arjun Sharma', notes: '' },
  { id: '2', room_number: '102', floor_number: 1, monthly_rent: 7500, electricity_rate: 8, status: 'vacant', property_id: '1', property_name: 'Shanti Niwas', tenant_name: '', notes: 'Recently painted' },
  { id: '3', room_number: '201', floor_number: 2, monthly_rent: 9000, electricity_rate: 8, status: 'occupied', property_id: '1', property_name: 'Shanti Niwas', tenant_name: 'Priya Patel', notes: '' },
  { id: '4', room_number: '202', floor_number: 2, monthly_rent: 9000, electricity_rate: 8, status: 'occupied', property_id: '1', property_name: 'Shanti Niwas', tenant_name: 'Ravi Kumar', notes: '' },
  { id: '5', room_number: 'A1', floor_number: 0, monthly_rent: 12000, electricity_rate: 6, status: 'occupied', property_id: '2', property_name: 'Green Villa', tenant_name: 'Sneha Gupta', notes: 'Includes parking' },
  { id: '6', room_number: 'A2', floor_number: 0, monthly_rent: 12000, electricity_rate: 6, status: 'occupied', property_id: '2', property_name: 'Green Villa', tenant_name: 'Mohan Das', notes: 'Includes parking' },
  { id: '7', room_number: 'B1', floor_number: 1, monthly_rent: 11000, electricity_rate: 6, status: 'vacant', property_id: '2', property_name: 'Green Villa', tenant_name: '', notes: '' },
  { id: '8', room_number: 'R01', floor_number: 0, monthly_rent: 5500, electricity_rate: 9, status: 'occupied', property_id: '3', property_name: 'Laxmi Residency', tenant_name: 'Deepak Verma', notes: '' },
  { id: '9', room_number: 'R02', floor_number: 0, monthly_rent: 5500, electricity_rate: 9, status: 'occupied', property_id: '3', property_name: 'Laxmi Residency', tenant_name: 'Kavita Singh', notes: '' },
  { id: '10', room_number: 'R03', floor_number: 0, monthly_rent: 5500, electricity_rate: 9, status: 'maintenance', property_id: '3', property_name: 'Laxmi Residency', tenant_name: '', notes: 'Plumbing work in progress' },
]

const statusBadge = (status: string) => {
  if (status === 'occupied') return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Occupied</span>
  if (status === 'vacant') return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Vacant</span>
  return <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">Maintenance</span>
}

export default function RoomsPage() {
  const { toast } = useToast()
  const [rooms, setRooms] = useState(sampleRooms)
  const [open, setOpen] = useState(false)
  const [editItem, setEditItem] = useState<typeof sampleRooms[0] | null>(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterProperty, setFilterProperty] = useState('all')

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'vacant', electricity_rate: '8', property_id: '1' }
  })

  const openAdd = () => { setEditItem(null); reset({ status: 'vacant', electricity_rate: '8', property_id: '1' }); setOpen(true) }
  const openEdit = (r: typeof sampleRooms[0]) => {
    setEditItem(r)
    reset({
      room_number: r.room_number,
      floor_number: String(r.floor_number),
      monthly_rent: String(r.monthly_rent),
      electricity_rate: String(r.electricity_rate),
      status: r.status as 'occupied' | 'vacant' | 'maintenance',
      property_id: r.property_id,
      notes: r.notes,
    })
    setOpen(true)
  }

  const onSubmit = (data: FormData) => {
    const propName = properties.find(p => p.id === data.property_id)?.name || ''
    if (editItem) {
      setRooms(prev => prev.map(r => r.id === editItem.id ? {
        ...r, ...data,
        floor_number: Number(data.floor_number) || 0,
        monthly_rent: Number(data.monthly_rent),
        electricity_rate: Number(data.electricity_rate),
        property_name: propName,
        notes: data.notes || '',
      } : r))
      toast({ title: 'Room updated', variant: 'success' })
    } else {
      setRooms(prev => [...prev, {
        ...data,
        id: Date.now().toString(),
        floor_number: Number(data.floor_number) || 0,
        monthly_rent: Number(data.monthly_rent),
        electricity_rate: Number(data.electricity_rate),
        property_name: propName,
        tenant_name: '',
        notes: data.notes || '',
      }])
      toast({ title: 'Room added', variant: 'success' })
    }
    setOpen(false)
  }

  const handleDelete = (id: string) => {
    setRooms(prev => prev.filter(r => r.id !== id))
    toast({ title: 'Room deleted', variant: 'destructive' })
  }

  const filtered = rooms.filter(r => {
    const matchSearch = r.room_number.toLowerCase().includes(search.toLowerCase()) ||
      r.tenant_name.toLowerCase().includes(search.toLowerCase()) ||
      r.property_name.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || r.status === filterStatus
    const matchProp = filterProperty === 'all' || r.property_id === filterProperty
    return matchSearch && matchStatus && matchProp
  })

  return (
    <div>
      <Header title="Rooms" subtitle="Manage all rooms across properties" />
      <div className="p-6">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <Input
              placeholder="Search rooms, tenants..."
              className="pl-9"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="All status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="occupied">Occupied</SelectItem>
              <SelectItem value="vacant">Vacant</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterProperty} onValueChange={setFilterProperty}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All properties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Properties</SelectItem>
              {properties.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={openAdd}>
            <Plus className="w-4 h-4" /> Add Room
          </Button>
        </div>

        {/* Summary */}
        <div className="flex gap-4 mb-5 text-sm">
          <span className="text-[hsl(var(--muted-foreground))]">{filtered.length} rooms shown</span>
          <span className="text-blue-600 font-medium">{filtered.filter(r => r.status === 'occupied').length} occupied</span>
          <span className="text-green-600 font-medium">{filtered.filter(r => r.status === 'vacant').length} vacant</span>
        </div>

        {/* Rooms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(room => (
            <Card key={room.id} className={`hover:shadow-md transition-shadow border-l-4 ${
              room.status === 'occupied' ? 'border-l-blue-500' :
              room.status === 'vacant' ? 'border-l-green-500' : 'border-l-orange-500'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold">Room {room.room_number}</span>
                    </div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">{room.property_name}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <MoreVertical className="w-3.5 h-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(room)}>
                        <Edit className="w-4 h-4 mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(room.id)} className="text-red-600">
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {statusBadge(room.status)}

                <div className="mt-3 space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-[hsl(var(--muted-foreground))]">Rent</span>
                    <span className="font-semibold">{formatCurrency(room.monthly_rent)}/mo</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[hsl(var(--muted-foreground))]">Electricity</span>
                    <span>₹{room.electricity_rate}/unit</span>
                  </div>
                  {room.floor_number !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[hsl(var(--muted-foreground))]">Floor</span>
                      <span>{room.floor_number === 0 ? 'Ground' : `Floor ${room.floor_number}`}</span>
                    </div>
                  )}
                  {room.tenant_name && (
                    <div className="pt-2 mt-2 border-t border-[hsl(var(--border))]">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Tenant</p>
                      <p className="text-sm font-medium">{room.tenant_name}</p>
                    </div>
                  )}
                  {room.notes && (
                    <p className="text-xs text-[hsl(var(--muted-foreground))] italic mt-1">{room.notes}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <DoorOpen className="w-12 h-12 text-[hsl(var(--muted-foreground))] mb-4" />
            <h3 className="font-semibold mb-1">No rooms found</h3>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Room' : 'Add New Room'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Property *</Label>
              <Select defaultValue={editItem?.property_id || '1'} onValueChange={v => setValue('property_id', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Room Number *</Label>
                <Input placeholder="101" {...register('room_number')} />
                {errors.room_number && <p className="text-xs text-red-500">{errors.room_number.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Floor</Label>
                <Input type="number" placeholder="0 = Ground" {...register('floor_number')} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Monthly Rent (₹) *</Label>
                <Input type="number" placeholder="7500" {...register('monthly_rent')} />
                {errors.monthly_rent && <p className="text-xs text-red-500">{errors.monthly_rent.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Electricity Rate (₹/unit) *</Label>
                <Input type="number" placeholder="8" {...register('electricity_rate')} />
                {errors.electricity_rate && <p className="text-xs text-red-500">{errors.electricity_rate.message}</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Status *</Label>
              <Select defaultValue={editItem?.status || 'vacant'} onValueChange={v => setValue('status', v as 'occupied' | 'vacant' | 'maintenance')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vacant">Vacant</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Input placeholder="Optional notes" {...register('notes')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">{editItem ? 'Update' : 'Add Room'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
