import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Restaurant from './models/Restaurant.js';
import Zone from './models/Zone.js';
import { connectDatabase } from './config/database.js';

dotenv.config();

/**
 * Script pour créer des données de test
 */
const seedData = async () => {
  try {
    await connectDatabase();

    console.log('🗑️  Nettoyage de la base de données...');
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await Zone.deleteMany({});

    console.log('👤 Création des utilisateurs de test...');
    
    // Admin
    const admin = await User.create({
      name: 'Admin Lomé Food',
      email: 'admin@lomefood.com',
      phone: '+22890000001',
      password: 'admin123',
      role: 'admin',
    });

    // Restaurant owner
    const restaurantOwner = await User.create({
      name: 'Restaurant Test',
      email: 'resto@lomefood.com',
      phone: '+22890000002',
      password: 'resto123',
      role: 'restaurant',
    });

    // Client test avec email
    const client = await User.create({
      name: 'Client Test',
      email: 'client@test.com',
      phone: '+22890123456',
      password: 'client123',
      role: 'client',
      addresses: [
        {
          label: 'Maison',
          gpsCoordinates: {
            latitude: 6.1319,
            longitude: 1.2228,
          },
          landmark: 'Face à la pharmacie, grand portail bleu',
          zone: 'Hédzranawoé',
        },
      ],
    });

    // Client sans email (téléphone uniquement)
    const clientPhoneOnly = await User.create({
      name: 'Kofi Mensah',
      phone: '+22890234567',
      password: 'kofi123',
      role: 'client',
      addresses: [
        {
          label: 'Maison',
          gpsCoordinates: {
            latitude: 6.1410,
            longitude: 1.2312,
          },
          landmark: 'Près du marché, maison verte',
          zone: 'Adidogomé',
        },
      ],
    });

    console.log('🏪 Création du restaurant...');
    const restaurant = await Restaurant.create({
      name: 'Chez Maman Akossiwa',
      description: 'Restaurant togolais traditionnel',
      address: 'Hédzranawoé, Lomé',
      phone: '+22890000002',
      whatsappNumber: '+22890000002',
      owner: restaurantOwner._id,
      isActive: true,
    });

    console.log('📍 Création des zones de livraison...');
    const zones = await Zone.insertMany([
      { name: 'Hédzranawoé', deliveryFee: 500, isActive: true },
      { name: 'Adidogomé', deliveryFee: 1000, isActive: true },
      { name: 'Agoè', deliveryFee: 1500, isActive: true },
      { name: 'Tokoin', deliveryFee: 800, isActive: true },
      { name: 'Bè', deliveryFee: 600, isActive: true },
      { name: 'Nyékonakpoè', deliveryFee: 1200, isActive: true },
    ]);

    console.log('✅ Données de test créées avec succès !');
    console.log('\n📋 Comptes de test:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👨‍💼 Admin:');
    console.log('   Email: admin@lomefood.com');
    console.log('   Téléphone: +22890000001');
    console.log('   Password: admin123');
    console.log('\n🏪 Restaurant:');
    console.log('   Email: resto@lomefood.com');
    console.log('   Téléphone: +22890000002');
    console.log('   Password: resto123');
    console.log('\n👤 Client (avec email):');
    console.log('   Email: client@test.com');
    console.log('   Téléphone: +22890123456');
    console.log('   Password: client123');
    console.log('\n👤 Client (téléphone uniquement):');
    console.log('   Nom: Kofi Mensah');
    console.log('   Téléphone: +22890234567 ou 90234567');
    console.log('   Password: kofi123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la création des données:', error);
    process.exit(1);
  }
};

seedData();
