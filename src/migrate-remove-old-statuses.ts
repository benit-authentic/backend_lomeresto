/**
 * Script de migration : Migre les commandes avec les anciens statuts ('accepted', 'ready')
 * - 'accepted' -> 'pending'
 * - 'ready' avec assignedDriver -> 'delivering'
 * - 'ready' sans assignedDriver -> 'pending'
 * Exécute avec : npx ts-node src/migrate-remove-old-statuses.ts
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

    console.log('🔄 Migration 1/3: Statut "accepted" -> "pending"...');
    const resultAccepted = await Order.updateMany(
      { status: 'accepted' },
      { $set: { status: 'pending' } }
    );
    console.log(`   📝 Commandes mises à jour: ${resultAccepted.modifiedCount}`);

    console.log('🔄 Migration 2/3: Statut "ready" avec livreur -> "delivering"...');
    const resultReadyWithDriver = await Order.updateMany(
      { status: 'ready', assignedDriver: { $exists: true, $ne: null } },
      { $set: { status: 'delivering' } }
    );
    console.log(`   📝 Commandes mises à jour: ${resultReadyWithDriver.modifiedCount}`);

    console.log('🔄 Migration 3/3: Statut "ready" sans livreur -> "pending"...');
    const resultReadyWithoutDriver = await Order.updateMany(
      { status: 'ready', $or: [{ assignedDriver: null }, { assignedDriver: { $exists: false } }] },
      { $set: { status: 'pending' } }
    );
    console.log(`   📝 Commandes mises à jour: ${resultReadyWithoutDriver.modifiedCount}`);

    const totalMigrated = resultAccepted.modifiedCount + resultReadyWithDriver.modifiedCount + resultReadyWithoutDriver.modifiedCount;
    console.log('✅ Migration terminée!');
    console.log(`   📊 Total des commandes migrées: ${totalMigrated}`);

    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  } catch (error) {
    console.error('❌ Erreur lors de la migration:', error);
    process.exit(1);
  }
};

migrate();
