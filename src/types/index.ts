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
  role: 'client' | 'admin' | 'restaurant' | 'delivery-driver';
  loyaltyPoints: number;      // Points totaux à vie (jamais réinitialisés)
  seasonPoints: number;       // Points de la saison actuelle (réinitialisables)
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

export type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'ready' | 'delivering' | 'delivered' | 'cancelled';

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
  subtotal: number;  // Virtual: totalAmount - deliveryFee
  deliveryFee: number;
  deliveryAddress: {
    gpsCoordinates: {
      latitude: number;
      longitude: number;
    };
    landmark: string;
    zone?: string;  // Optionnel - utilisé uniquement si pas de GPS ou pour affichage
    googleMapsUrl?: string;  // Lien Google Maps pour navigation
  };
  distance?: number;  // Distance en km (calculée avec Haversine)
  estimatedDeliveryTime?: number;  // Temps estimé en minutes
  status: OrderStatus;
  pointsEarned: number;
  paymentMethod: 'cash' | 'mobile_money';
  notes?: string;
  assignedDriver?: Types.ObjectId;  // Livreur assigné à la commande
  driverLocation?: {  // Position GPS du livreur pendant la livraison
    latitude: number;
    longitude: number;
    lastUpdated: Date;
  };
  acceptedAt?: Date;
  readyAt?: Date;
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
  location: {
    latitude: number;
    longitude: number;
  };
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
    role: 'client' | 'admin' | 'restaurant' | 'delivery-driver';
    email: string;
  };
}

// ============================================
// JWT PAYLOAD
// ============================================

export interface JWTPayload {
  id: string;
  role: 'client' | 'admin' | 'restaurant' | 'delivery-driver';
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
  loyaltyPointsUpdate: (data: { loyaltyPoints: number; seasonPoints: number; pointsChange: number }) => void;
  newOrderReady: (order: IOrder) => void;  // Nouvelle commande prête pour les livreurs
  orderTaken: (order: IOrder) => void;  // Commande prise par un livreur (notif au restaurant)
  driverLocationUpdate: (location: { latitude: number; longitude: number; lastUpdated: Date }) => void;  // Position GPS du livreur
}

export interface ClientToServerEvents {
  joinRestaurant: (restaurantOwnerId: string) => void;  // ID du propriétaire (user avec role 'restaurant')
  joinCustomer: (customerId: string) => void;
  joinDeliveryDriver: (driverId: string) => void;  // Livreur rejoint les salles de livraison
  joinMenuUpdates: () => void;  // Client s'abonne aux updates du menu (tous restaurants)
  leaveMenuUpdates: () => void;  // Client se désabonne des updates du menu
}

// ============================================
// FILE UPLOAD
// ============================================

export interface ImageUploadResult {
  url: string;
  publicId: string;
}
