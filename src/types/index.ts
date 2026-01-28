import { Request } from 'express';
import { Document, Types } from 'mongoose';

// ============================================
// USER TYPES
// ============================================

export interface IUserAddress {
  _id?: any;
  label: string;
  gpsCoordinates: {
    latitude: number;
    longitude: number;
  };
  landmark: string;
  zone: string;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'client' | 'admin' | 'restaurant';
  loyaltyPoints: number;
  isActive: boolean;
  isBanned: boolean;
  addresses: IUserAddress[];
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

// ============================================
// MENU ITEM TYPES
// ============================================

export interface IMenuItem extends Document {
  _id: Types.ObjectId;
  name: string;
  description: string;
  price: number;
  category: 'plat' | 'pack' | 'boisson' | 'dessert';
  imageUrl: string;
  imagePublicId: string;
  isAvailable: boolean;
  isPack: boolean;
  packItems?: string[];
  restaurant: Types.ObjectId;
  preparationTime: number;
  tags: string[];
  featured: boolean;
  discount?: {
    percentage: number;
    validUntil: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// ORDER TYPES
// ============================================

export type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'delivering' | 'delivered' | 'cancelled';

export interface IOrderItem {
  menuItem: Types.ObjectId;
  name: string;
  quantity: number;
  price: number;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  orderNumber: string;
  customer: Types.ObjectId;
  restaurant: Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  deliveryFee: number;
  deliveryAddress: {
    gpsCoordinates: {
      latitude: number;
      longitude: number;
    };
    landmark: string;
    zone: string;
  };
  status: OrderStatus;
  pointsEarned: number;
  paymentMethod: 'cash' | 'mobile_money';
  notes?: string;
  acceptedAt?: Date;
  deliveredAt?: Date;
  cancelledAt?: Date;
  cancelReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// RESTAURANT TYPES
// ============================================

export interface IRestaurant extends Document {
  _id: Types.ObjectId;
  name: string;
  description: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  logo: string;
  isActive: boolean;
  owner: Types.ObjectId;
  openingHours: {
    [key: string]: {
      open: string;
      close: string;
      closed: boolean;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// ZONE TYPES
// ============================================

export interface IZone extends Document {
  _id: Types.ObjectId;
  name: string;
  deliveryFee: number;
  isActive: boolean;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// AUTH REQUEST
// ============================================

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: 'client' | 'admin' | 'restaurant';
    email: string;
  };
}

// ============================================
// JWT PAYLOAD
// ============================================

export interface JWTPayload {
  id: string;
  role: 'client' | 'admin' | 'restaurant';
  email: string;
}

// ============================================
// API RESPONSE
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// ============================================
// SOCKET EVENTS
// ============================================

export interface ServerToClientEvents {
  newOrder: (order: IOrder) => void;
  orderStatusUpdate: (data: { orderId: string; status: OrderStatus }) => void;
  menuItemUpdate: (menuItem: IMenuItem) => void;
}

export interface ClientToServerEvents {
  joinRestaurant: (restaurantId: string) => void;
  joinCustomer: (customerId: string) => void;
}

// ============================================
// FILE UPLOAD
// ============================================

export interface ImageUploadResult {
  url: string;
  publicId: string;
}
