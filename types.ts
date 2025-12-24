
export interface ColorStock {
  colorName: string;
  quantity: number;
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  category: 'SUV' | 'Sedan' | 'Hatchback' | 'Truck' | 'Coupe' | 'Other';
  description: string;
  stockByColor: ColorStock[];
  totalStock: number;
  imageUrl?: string;
  createdAt: string;
}

export interface RentalRequest {
  id: string;
  customerName: string;
  customerPhone: string;
  vehicleId: string;
  vehicleName: string;
  hours: number;
  totalPrice: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export enum AppView {
  CUSTOMER_HOME = 'CUSTOMER_HOME',
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  INVENTORY = 'INVENTORY',
  ADD_VEHICLE = 'ADD_VEHICLE',
  ADMIN_USERS = 'ADMIN_USERS',
  RENTAL_REQUESTS = 'RENTAL_REQUESTS'
}

export type UserRole = 'ADMIN' | 'STAFF';

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: UserRole;
}
