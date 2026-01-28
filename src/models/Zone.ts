import mongoose, { Schema } from 'mongoose';
import type { IZone } from '../types/index.js';

const zoneSchema = new Schema<IZone>(
  {
    name: {
      type: String,
      required: [true, 'Le nom de la zone est requis'],
      trim: true,
      unique: true,
    },
    deliveryFee: {
      type: Number,
      required: [true, 'Les frais de livraison sont requis'],
      min: [0, 'Les frais de livraison ne peuvent pas être négatifs'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    coordinates: {
      latitude: Number,
      longitude: Number,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour la recherche
zoneSchema.index({ name: 1 });
zoneSchema.index({ isActive: 1 });

export default mongoose.model<IZone>('Zone', zoneSchema);
