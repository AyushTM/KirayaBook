export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface Property {
  id: string;
  user_id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  description?: string;
  created_at: string;
  updated_at: string;
  rooms?: Room[];
  _count?: { rooms: number; tenants: number };
}

export interface Room {
  id: string;
  property_id: string;
  room_number: string;
  floor_number?: number;
  monthly_rent: number;
  electricity_rate: number;
  status: 'occupied' | 'vacant' | 'maintenance';
  notes?: string;
  created_at: string;
  updated_at: string;
  property?: Property;
  tenant?: Tenant;
}

export interface Tenant {
  id: string;
  user_id: string;
  room_id: string;
  property_id: string;
  full_name: string;
  phone: string;
  email?: string;
  permanent_address?: string;
  id_proof_number?: string;
  monthly_rent: number;
  security_deposit: number;
  joining_date: string;
  leaving_date?: string;
  emergency_contact?: string;
  notes?: string;
  status: 'active' | 'vacated';
  created_at: string;
  updated_at: string;
  room?: Room;
  property?: Property;
}

export interface RentPayment {
  id: string;
  tenant_id: string;
  room_id: string;
  property_id: string;
  month: string; // YYYY-MM format
  rent_amount: number;
  due_date: string;
  amount_paid: number;
  remaining_balance: number;
  payment_date?: string;
  payment_mode?: 'cash' | 'upi' | 'bank_transfer' | 'cheque';
  status: 'paid' | 'partial' | 'pending' | 'overdue';
  receipt_number?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  tenant?: Tenant;
  room?: Room;
  property?: Property;
}

export interface ElectricityRecord {
  id: string;
  room_id: string;
  property_id: string;
  tenant_id?: string;
  month: string;
  previous_reading: number;
  current_reading: number;
  units_consumed: number;
  unit_rate: number;
  bill_amount: number;
  is_paid: boolean;
  payment_date?: string;
  created_at: string;
  updated_at: string;
  room?: Room;
  tenant?: Tenant;
}

export interface Deposit {
  id: string;
  tenant_id: string;
  property_id: string;
  amount_collected: number;
  amount_refunded: number;
  remaining_amount: number;
  collection_date: string;
  refund_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  tenant?: Tenant;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'rent_due' | 'overdue' | 'payment_received' | 'vacant_room' | 'new_tenant';
  is_read: boolean;
  created_at: string;
  reference_id?: string;
  reference_type?: string;
}

export interface DashboardStats {
  total_properties: number;
  total_rooms: number;
  occupied_rooms: number;
  vacant_rooms: number;
  total_tenants: number;
  monthly_rent_collected: number;
  pending_rent: number;
  electricity_revenue: number;
  overdue_count: number;
}

export interface MonthlyRevenue {
  month: string;
  rent: number;
  electricity: number;
  total: number;
}
