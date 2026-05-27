/**
 * Script de migration : Renomme tous les statuts 'preparing' en 'accepted'
 * Exécute avec : npx ts-node src/migrate-preparing-status.ts
 */

import mongoose from 'mongoose';
import Order from './models/Order.js';
import { config } from 'dotenv';

config();

const migrate = async () => {
  try {
    const dbUrl = process.env.MONGODB_URI;
    if (!dbUrl) {
      throw new Error('MONGODB_URI not defined in .env');
    }

    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(dbUrl);
    console.log('✅ Connecté à MongoDB');

    console.log('🔄 Recherche des commandes avec statut "preparing"...');
    const result = await Order.updateMany(
      { status: 'preparing' },
      { $set: { status: 'accepted' } }
    );

    console.log(`✅ Migration terminée!`);
    console.log(`   📝 Commandes mises à jour: ${result.modifiedCount}`);
    console.log(`   ⏭️  Commandes non affectées: ${result.matchedCount - result.modifiedCount}`);

    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  } catch (error) {
    console.error('❌ Erreur lors de la migration:', error);
    process.exit(1);
  }
};

migrate();
