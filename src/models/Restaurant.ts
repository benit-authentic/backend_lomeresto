import mongoose, { Schema } from 'mongoose';
import type { IRestaurant } from '../types/index.js';

const restaurantSchema = new Schema<IRestaurant>(
  {
    name: {
      type: String,
      required: [true, 'Le nom du restaurant est requis'],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      required: [true, 'L\'adresse est requise'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Le numéro de téléphone est requis'],
      match: [/^(\+228)?[0-9]{8}$/, 'Numéro de téléphone invalide'],
    },
    whatsappNumber: {
      type: String,
      required: [true, 'Le numéro WhatsApp est requis'],
      match: [/^(\+228)?[0-9]{8}$/, 'Numéro WhatsApp invalide'],
    },
    logo: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le propriétaire est requis'],
    },
    location: {
      latitude: {
        type: Number,
        required: [true, 'La latitude est requise'],
        min: -90,
        max: 90,
      },
      longitude: {
        type: Number,
        required: [true, 'La longitude est requise'],
        min: -180,
        max: 180,
      },
    },
    openingHours: {
      type: Map,
      of: new Schema(
        {
          open: {
            type: String,
            required: true,
          },
          close: {
            type: String,
            required: true,
          },
          closed: {
            type: Boolean,
            default: false,
          },
        },
        { _id: false }
      ),
      default: {
        lundi: { open: '08:00', close: '22:00', closed: false },
        mardi: { open: '08:00', close: '22:00', closed: false },
        mercredi: { open: '08:00', close: '22:00', closed: false },
        jeudi: { open: '08:00', close: '22:00', closed: false },
        vendredi: { open: '08:00', close: '22:00', closed: false },
        samedi: { open: '08:00', close: '22:00', closed: false },
        dimanche: { open: '08:00', close: '22:00', closed: false },
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index pour la recherche
restaurantSchema.index({ name: 1 });
restaurantSchema.index({ owner: 1 });
restaurantSchema.index({ isActive: 1 });

export default mongoose.model<IRestaurant>('Restaurant', restaurantSchema);
