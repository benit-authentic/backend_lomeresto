import mongoose, { Schema } from 'mongoose';
import type { IOrder } from '../types/index.js';

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: false,  // Généré automatiquement
      unique: true,
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le client est requis'],
    },
    restaurant: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Le restaurant est requis'],
    },
    items: [
      {
        menuItem: {
          type: Schema.Types.ObjectId,
          ref: 'MenuItem',
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryAddress: {
      gpsCoordinates: {
        latitude: {
          type: Number,
          required: false,  // Optionnel si zone fournie
        },
        longitude: {
          type: Number,
          required: false,  // Optionnel si zone fournie
        },
      },
      landmark: {
        type: String,
        required: [true, 'Le point de repère est requis'],
        trim: true,
      },
      zone: {
        type: String,
        required: false,  // Optionnel - uniquement si pas de GPS
        trim: true,
      },
      googleMapsUrl: {
        type: String,
        trim: true,
      },
    },
    distance: {
      type: Number,
      min: 0,
    },
    estimatedDeliveryTime: {
      type: Number,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'preparing', 'ready', 'delivering', 'delivered', 'cancelled'],
      default: 'pending',
    },
    pointsEarned: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['cash'],
      default: 'cash',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    assignedDriver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    driverLocation: {
      latitude: {
        type: Number,
      },
      longitude: {
        type: Number,
      },
      lastUpdated: {
        type: Date,
      },
    },
    acceptedAt: Date,
    readyAt: Date,
    deliveredAt: Date,
    cancelledAt: Date,
    cancelReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour les recherches
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ restaurant: 1, status: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

// Champ virtuel pour le sous-total (totalAmount - deliveryFee)
orderSchema.virtual('subtotal').get(function () {
  return this.totalAmount - this.deliveryFee;
});

// Inclure les virtuels dans JSON et Object
orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

// Générer un numéro de commande unique avant la sauvegarde
orderSchema.pre('save', async function () {
  if (this.isNew) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    // Compter les commandes du jour
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const count = await mongoose.model('Order').countDocuments({
      createdAt: { $gte: startOfDay },
    });
    
    const sequence = String(count + 1).padStart(4, '0');
    this.orderNumber = `LFE${year}${month}${day}${sequence}`;
  }
});

export default mongoose.model<IOrder>('Order', orderSchema);
