import mongoose, { Schema } from 'mongoose';
import type { IMenuItem } from '../types/index.js';

const menuItemSchema = new Schema<IMenuItem>(
  {
    name: {
      type: String,
      required: [true, 'Le nom du plat est requis'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Le prix est requis'],
      min: [0, 'Le prix ne peut pas être négatif'],
    },
    category: {
      type: String,
      enum: ['plat', 'grillade', 'accompagnement', 'pack', 'boisson', 'dessert'],
      required: [true, 'La catégorie est requise'],
    },
    imageUrl: {
      type: String,
      required: [true, 'L\'image est requise'],
    },
    imagePublicId: {
      type: String,
      required: [true, 'L\'ID public de l\'image est requis'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isPack: {
      type: Boolean,
      default: false,
    },
    packItems: [
      {
        type: String,
      },
    ],
    restaurant: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Le restaurant est requis'],
    },
    preparationTime: {
      type: Number,
      default: 30,
      min: [0, 'Le temps de préparation ne peut pas être négatif'],
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    featured: {
      type: Boolean,
      default: false,
    },
    discount: {
      percentage: {
        type: Number,
        min: 0,
        max: 100,
      },
      validUntil: {
        type: Date,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index pour la recherche et les filtres
menuItemSchema.index({ restaurant: 1, category: 1 });
menuItemSchema.index({ restaurant: 1, isAvailable: 1 });
menuItemSchema.index({ restaurant: 1, featured: 1 });
menuItemSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Virtual pour obtenir le prix avec réduction
menuItemSchema.virtual('discountedPrice').get(function () {
  if (this.discount && this.discount.validUntil && new Date() < this.discount.validUntil) {
    return this.price - (this.price * this.discount.percentage) / 100;
  }
  return this.price;
});

export default mongoose.model<IMenuItem>('MenuItem', menuItemSchema);
