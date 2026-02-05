import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import type { IUser } from '../types/index.js';

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
    },
    email: {
      type: String,
      required: false,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email invalide'],
    },
    phone: {
      type: String,
      required: [true, 'Le numéro de téléphone est requis'],
      unique: true,
      match: [/^(\+228)?[0-9]{8}$/, 'Numéro de téléphone invalide (format: +22890123456 ou 90123456)'],
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
      select: false, // Ne pas renvoyer le password par défaut
    },
    role: {
      type: String,
      enum: ['client', 'admin', 'restaurant', 'delivery-driver'],
      default: 'client',
    },
    loyaltyPoints: {
      type: Number,
      default: 0,
      min: 0,
      comment: 'Points totaux à vie (jamais réinitialisés)',
    },
    seasonPoints: {
      type: Number,
      default: 0,
      min: 0,
      comment: 'Points de la saison actuelle (réinitialisables)',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    addresses: [
      {
        label: {
          type: String,
          trim: true,
        },
        gpsCoordinates: {
          latitude: {
            type: Number,
            required: true,
          },
          longitude: {
            type: Number,
            required: true,
          },
        },
        landmark: {
          type: String,
          required: [true, 'Le point de repère est requis'],
          trim: true,
        },
        zone: {
          type: String,
          required: [true, 'La zone est requise'],
          trim: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index pour la recherche
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });

// Hash password avant sauvegarde
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  
  this.password = await bcrypt.hash(this.password, 12);
});

// Méthode pour comparer les passwords
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>('User', userSchema);
