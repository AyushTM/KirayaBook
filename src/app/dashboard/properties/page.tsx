'use client'

import React, { useState } from 'react'
import { Plus, Building2, MapPin, DoorOpen, Users, Edit, Trash2, MoreVertical } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Header } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label, Card, CardContent, CardHeader, CardTitle, Textarea } from '@/components/ui/elements'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useToast } from '@/components/ui/toast'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().length(6, 'Enter valid 6-digit pincode'),
  description: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const sampleProperties = [
  {
    id: '1', name: 'Shanti Niwas', address: '14, MG Road', city: 'Bhopal', state: 'Madhya Pradesh',
    pincode: '462001', description: 'Ground floor PG for working professionals',
    rooms: 8, occupied: 7, tenants: 7
  },
  {
    id: '2', name: 'Green Villa Apartments', address: '56, Sector 12, Arera Colony', city: 'Bhopal',
    state: 'Madhya Pradesh', pincode: '462016', description: 'Modern 2BHK flats with parking',
    rooms: 6, occupied: 5, tenants: 5
  },
  {
    id: '3', name: 'Laxmi Residency', address: '22, Link Road', city: 'Jabalpur', state: 'Madhya Pradesh',
    pincode: '482001', description: 'Budget PG rooms near college area',
    rooms: 6, occupied: 5, tenants: 5
  },
]

export default function PropertiesPage() {
  const { toast } = useToast()
  const [properties, setProperties] = useState(sampleProperties)
  const [open, setOpen] = useState(false)
  const [editItem, setEditItem] = useState<typeof sampleProperties[0] | null>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const openAdd = () => { setEditItem(null); reset({}); setOpen(true) }
  const openEdit = (p: typeof sampleProperties[0]) => {
    setEditItem(p)
    reset(p)
    setOpen(true)
  }

  const onSubmit = (data: FormData) => {
    if (editItem) {
      setProperties(prev => prev.map(p => p.id === editItem.id ? { ...p, ...data } : p))
      toast({ title: 'Property updated', variant: 'success' })
    } else {
      setProperties(prev => [...prev, { ...data, id: Date.now().toString(), rooms: 0, occupied: 0, tenants: 0, description: data.description || '' }])
      toast({ title: 'Property added', variant: 'success' })
    }
    setOpen(false)
    reset()
  }

  const handleDelete = (id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id))
    toast({ title: 'Property deleted', variant: 'destructive' })
  }

  return (
    <div>
      <Header title="Properties" subtitle="Manage your rental properties" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-[hsl(var(--muted-foreground))] text-sm">{properties.length} properties total</p>
          </div>
          <Button onClick={openAdd}>
            <Plus className="w-4 h-4" /> Add Property
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {properties.map(p => (
            <Card key={p.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{p.name}</CardTitle>
                      <div className="flex items-center gap-1 mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">
                        <MapPin className="w-3 h-3" />
                        {p.city}, {p.state}
                      </div>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(p)}>
                        <Edit className="w-4 h-4 mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(p.id)} className="text-red-600">
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">{p.address}, {p.pincode}</p>
                {p.description && (
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4 line-clamp-2">{p.description}</p>
                )}
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[hsl(var(--border))]">
                  <div className="text-center">
                    <p className="text-lg font-bold text-[hsl(var(--foreground))]">{p.rooms}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Rooms</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-green-600">{p.occupied}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Occupied</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-[hsl(var(--primary))]">{p.tenants}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Tenants</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Empty state */}
          {properties.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
              <Building2 className="w-12 h-12 text-[hsl(var(--muted-foreground))] mb-4" />
              <h3 className="font-semibold mb-1">No properties yet</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">Add your first property to get started</p>
              <Button onClick={openAdd}><Plus className="w-4 h-4" /> Add Property</Button>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Property' : 'Add New Property'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Property Name *</Label>
              <Input placeholder="e.g. Shanti Niwas" {...register('name')} />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Address *</Label>
              <Input placeholder="Street address" {...register('address')} />
              {errors.address && <p className="text-xs text-red-500">{errors.address.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>City *</Label>
                <Input placeholder="Bhopal" {...register('city')} />
                {errors.city && <p className="text-xs text-red-500">{errors.city.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>State *</Label>
                <Input placeholder="Madhya Pradesh" {...register('state')} />
                {errors.state && <p className="text-xs text-red-500">{errors.state.message}</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Pincode *</Label>
              <Input placeholder="462001" maxLength={6} {...register('pincode')} />
              {errors.pincode && <p className="text-xs text-red-500">{errors.pincode.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea placeholder="Brief description..." {...register('description')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">{editItem ? 'Update' : 'Add Property'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
