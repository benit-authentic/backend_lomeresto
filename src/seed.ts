import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Restaurant from './models/Restaurant.js';
import Zone from './models/Zone.js';
import MenuItem from './models/MenuItem.js';
import { connectDatabase } from './config/database.js';

dotenv.config();

/**
 * Script pour créer des données de test pour CHEF T
 */
const seedData = async () => {
  try {
    await connectDatabase();

    console.log('🗑️  Nettoyage de la base de données...');
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await Zone.deleteMany({});
    await MenuItem.deleteMany({});

    console.log('👤 Création des utilisateurs de test...');
    
    // Admin
    const admin = await User.create({
      name: 'Admin CHEF T',
      email: 'admin@cheft.tg',
      phone: '+22890000001',
      password: 'admin123',
      role: 'admin',
    });

    // Restaurant owner (CHEF T)
    const restaurantOwner = await User.create({
      name: 'Chef Thibault',
      email: 'chef@cheft.tg',
      phone: '+22890111111',
      password: 'chef123',
      role: 'restaurant',
    });

    // Clients avec email et adresses
    const clients = await User.insertMany([
      {
        name: 'Amavi Koffi',
        phone: '+22890123456',
        email: 'amavi.koffi@gmail.com',
        password: 'client123',
        role: 'client',
        loyaltyPoints: 250,
        seasonPoints: 42,
        addresses: [
          {
            label: 'Maison',
            gpsCoordinates: { latitude: 6.1319, longitude: 1.2228 },
            landmark: 'Face à la pharmacie du coin, portail bleu',
            zone: 'Hédzranawoé',
          },
        ],
      },
      {
        name: 'Esinam Agbodjan',
        phone: '+22890234567',
        password: 'client123',
        role: 'client',
        loyaltyPoints: 180,
        seasonPoints: 38,
        addresses: [
          {
            label: 'Bureau',
            gpsCoordinates: { latitude: 6.1410, longitude: 1.2312 },
            landmark: 'Près du marché d\'Adidogomé, maison verte',
            zone: 'Adidogomé',
          },
        ],
      },
      {
        name: 'Kokou Mensah',
        phone: '+22890345678',
        email: 'kokou.m@yahoo.fr',
        password: 'client123',
        role: 'client',
        loyaltyPoints: 420,
        seasonPoints: 35,
        addresses: [
          {
            label: 'Domicile',
            gpsCoordinates: { latitude: 6.1756, longitude: 1.2547 },
            landmark: 'Derrière la station Total, villa blanche',
            zone: 'Tokoin',
          },
          {
            label: 'Travail',
            gpsCoordinates: { latitude: 6.1280, longitude: 1.2156 },
            landmark: 'Immeuble Nicodem, 3ème étage',
            zone: 'Bè',
          },
        ],
      },
      {
        name: 'Abla Sessou',
        phone: '+22890456789',
        password: 'client123',
        role: 'client',
        loyaltyPoints: 95,
        seasonPoints: 28,
        addresses: [
          {
            label: 'Maison',
            gpsCoordinates: { latitude: 6.2089, longitude: 1.2456 },
            landmark: 'Près de l\'église catholique, maison rose',
            zone: 'Agoè',
          },
        ],
      },
      {
        name: 'Yao Kumako',
        phone: '+22890567890',
        email: 'yao.kumako@outlook.com',
        password: 'client123',
        role: 'client',
        loyaltyPoints: 560,
        seasonPoints: 22,
        addresses: [
          {
            label: 'Résidence',
            gpsCoordinates: { latitude: 6.1623, longitude: 1.2789 },
            landmark: 'Carrefour Nyékonakpoè, maison 3 étages',
            zone: 'Nyékonakpoè',
          },
        ],
      },
    ]);

    console.log('🏪 Création du restaurant CHEF T...');
    const restaurant = await Restaurant.create({
      name: 'CHEF T',
      description: 'Restaurant togolais moderne proposant une cuisine traditionnelle revisitée avec des produits frais et locaux. Spécialités togolaises, grillades et plats fusion.',
      address: 'Boulevard du 13 Janvier, Hédzranawoé, Lomé',
      phone: '+22890111111',
      whatsappNumber: '+22890111111',
      owner: restaurantOwner._id,
      isActive: true,
      location: {
        latitude: 6.220774714751154,  // Coordonnées GPS exactes CHEF T
        longitude: 1.194608549851822,
      },
    });

    console.log('📍 Création des zones de livraison...');
    const zones = await Zone.insertMany([
      { name: 'Hédzranawoé', deliveryFee: 500, isActive: true },
      { name: 'Adidogomé', deliveryFee: 1000, isActive: true },
      { name: 'Agoè', deliveryFee: 1500, isActive: true },
      { name: 'Tokoin', deliveryFee: 800, isActive: true },
      { name: 'Bè', deliveryFee: 600, isActive: true },
      { name: 'Nyékonakpoè', deliveryFee: 1200, isActive: true },
      { name: 'Kégué', deliveryFee: 700, isActive: true },
      { name: 'Amoutivé', deliveryFee: 900, isActive: true },
      { name: 'Cacavéli', deliveryFee: 1100, isActive: true },
    ]);

    console.log('🍽️  Création du menu CHEF T...');
    const menuItems = await MenuItem.insertMany([
      // === PLATS TRADITIONNELS ===
      {
        name: 'Riz sauce arachide',
        description: 'Riz blanc parfumé accompagné de notre sauce arachide onctueuse préparée avec des arachides fraîches, poulet fermier et légumes locaux',
        price: 1500,
        category: 'plat',
        imageUrl: 'https://media.istockphoto.com/id/1190330112/fr/photo/porc-et-l%C3%A9gumes-frits-sur-le-fond-blanc.jpg?s=612x612&w=0&k=20&c=P3RDvo5wFi4u8M0q0Ju4uDvHWZRJ3TX3IzNZc9gIZic=',
        imagePublicId: 'cheft/riz-sauce-arachide',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 20,
        tags: ['populaire', 'traditionnel', 'épicé'],
      },
      {
        name: 'Fufu + sauce graine',
        description: 'Fufu de manioc traditionnel servi avec notre sauce graine aux crabes frais et poisson fumé',
        price: 2500,
        category: 'plat',
        imageUrl: 'https://www.papillesetpupilles.fr/opengraph_image/168636',
        imagePublicId: 'cheft/fufu-sauce-graine',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 30,
        tags: ['traditionnel', 'authentique'],
      },
      {
        name: 'Pâte de maïs + sauce gombo',
        description: 'Pâte de maïs onctueuse accompagnée de sauce gombo aux crevettes et légumes frais du marché',
        price: 2000,
        category: 'plat',
        imageUrl: 'https://www.santamariaworld.com/optimized/maximum/globalassets/netherlands/recepten/85.-gemengde-visschotel-geserveerd-met-een-frisse-groene-salsa.jpg',
        imagePublicId: 'cheft/pate-gombo',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 25,
        tags: ['traditionnel', 'santé'],
      },
      {
        name: 'Riz gras',
        description: 'Riz parfumé cuisiné dans notre bouillon de viande aux épices, avec légumes, viande de bœuf et poulet',
        price: 2200,
        category: 'plat',
        imageUrl: 'https://mag.guydemarle.com/app/uploads/2025/04/cassoulet-1024x598.jpg',
        imagePublicId: 'cheft/riz-gras',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 30,
        tags: ['populaire', 'copieux'],
      },
      {
        name: 'Akoumé Détsi',
        description: 'Pâte de maïs fermenté servie avec sauce tomate épicée, poisson fumé et légumes sautés',
        price: 1800,
        category: 'plat',
        imageUrl: 'https://www.etape-gourmande.fr/upload/formule/0001/231020-011017-formule-plat-du-jour.jpg',
        imagePublicId: 'cheft/akoume',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 20,
        tags: ['traditionnel', 'léger'],
      },

      // === GRILLADES & SPÉCIALITÉS ===
      {
        name: 'Poulet braisé complet',
        description: 'Poulet fermier mariné 24h aux épices africaines, grillé au feu de bois, servi avec alloco et piment',
        price: 4500,
        category: 'plat',
        imageUrl: 'https://ichef.bbci.co.uk/ace/ws/640/cpsprodpb/ec39/live/13305a10-de5f-11ef-a319-fb4e7360c4ec.png.webp',
        imagePublicId: 'cheft/poulet-braise',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 35,
        tags: ['grillades', 'populaire', 'signature'],
      },
      {
        name: 'Poisson braisé (Tilapia)',
        description: 'Tilapia frais du jour grillé aux épices locales, accompagné d\'atiéké et sauce tomate pimentée',
        price: 5000,
        category: 'plat',
        imageUrl: 'https://tb-static.uber.com/prod/image-proc/processed_images/2721cfb41d0c4e4266dfd1c6c2280a70/fb86662148be855d931b37d6c1e5fcbe.jpeg',
        imagePublicId: 'cheft/poisson-braise',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 30,
        tags: ['grillades', 'poisson', 'premium'],
      },
      {
        name: 'Brochettes mixtes (5 pièces)',
        description: 'Assortiment de brochettes de bœuf, poulet et foie, marinées et grillées, servies avec oignons frais',
        price: 3000,
        category: 'plat',
        imageUrl: 'https://i.pinimg.com/474x/a7/4a/74/a74a74fe08baf488c18f2c118dc198fa.jpg',
        imagePublicId: 'cheft/brochettes',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 25,
        tags: ['grillades', 'populaire'],
      },
      {
        name: 'Kédjénou de poulet',
        description: 'Poulet mijoté lentement avec tomates, oignons, aubergines et piments dans une marmite traditionnelle',
        price: 3500,
        category: 'plat',
        imageUrl: 'https://i.ytimg.com/vi/o9v9co-ohWc/maxresdefault.jpg',
        imagePublicId: 'cheft/kedjenou',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 40,
        tags: ['traditionnel', 'signature'],
      },

      // === PACKS & MENUS ===
      {
        name: 'Pack Famille (4 personnes)',
        description: 'Poulet braisé complet, riz gras XL, alloco, salade et 4 boissons au choix',
        price: 12000,
        category: 'pack',
        imageUrl: 'https://africa-cuisine.com/wp-content/uploads/2023/02/meilleur-recette-africaine.jpeg',
        imagePublicId: 'cheft/pack-famille',
        isAvailable: true,
        isPack: true,
        packItems: ['Poulet braisé', 'Riz gras XL', 'Alloco', 'Salade', '4 boissons'],
        restaurant: restaurant._id,
        preparationTime: 40,
        tags: ['pack', 'économique', 'famille'],
      },
      {
        name: 'Pack Déjeuner Express',
        description: 'Plat du jour + boisson + dessert - Idéal pause déjeuner',
        price: 2500,
        category: 'pack',
        imageUrl: 'https://www.vudaf.com/wp-content/uploads/2023/07/plat-africain-diaspora.jpeg',
        imagePublicId: 'cheft/pack-dejeuner',
        isAvailable: true,
        isPack: true,
        packItems: ['Plat du jour', 'Boisson', 'Dessert'],
        restaurant: restaurant._id,
        preparationTime: 15,
        tags: ['pack', 'rapide', 'économique'],
      },

      // === ACCOMPAGNEMENTS ===
      {
        name: 'Alloco (Bananes plantains frites)',
        description: 'Bananes plantains bien mûres frites à l\'huile d\'arachide, servies avec sauce pimentée',
        price: 800,
        category: 'plat',
        imageUrl: 'https://media.istockphoto.com/id/1190330112/fr/photo/porc-et-l%C3%A9gumes-frits-sur-le-fond-blanc.jpg?s=612x612&w=0&k=20&c=P3RDvo5wFi4u8M0q0Ju4uDvHWZRJ3TX3IzNZc9gIZic=',
        imagePublicId: 'cheft/alloco',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 10,
        tags: ['accompagnement', 'végétarien'],
      },
      {
        name: 'Atiéké',
        description: 'Semoule de manioc fermenté, accompagnement idéal pour les grillades',
        price: 500,
        category: 'plat',
        imageUrl: 'https://www.papillesetpupilles.fr/opengraph_image/168636',
        imagePublicId: 'cheft/atieke',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 5,
        tags: ['accompagnement', 'léger'],
      },

      // === BOISSONS ===
      {
        name: 'Bissap (Hibiscus)',
        description: 'Boisson rafraîchissante à base de fleurs d\'hibiscus, légèrement sucrée',
        price: 500,
        category: 'boisson',
        imageUrl: 'https://www.santamariaworld.com/optimized/maximum/globalassets/netherlands/recepten/85.-gemengde-visschotel-geserveerd-met-een-frisse-groene-salsa.jpg',
        imagePublicId: 'cheft/bissap',
        isAvailable: true,
        restaurant: restaurant._id,
        tags: ['boisson', 'naturel', 'santé'],
      },
      {
        name: 'Gnamankoudji (Gingembre)',
        description: 'Jus de gingembre frais épicé et revigorant, excellent pour la digestion',
        price: 600,
        category: 'boisson',
        imageUrl: 'https://mag.guydemarle.com/app/uploads/2025/04/cassoulet-1024x598.jpg',
        imagePublicId: 'cheft/gnamankoudji',
        isAvailable: true,
        restaurant: restaurant._id,
        tags: ['boisson', 'naturel', 'santé'],
      },
      {
        name: 'Jus de Tamarin',
        description: 'Jus de tamarin frais, sucré-acidulé et désaltérant',
        price: 600,
        category: 'boisson',
        imageUrl: 'https://www.etape-gourmande.fr/upload/formule/0001/231020-011017-formule-plat-du-jour.jpg',
        imagePublicId: 'cheft/tamarin',
        isAvailable: true,
        restaurant: restaurant._id,
        tags: ['boisson', 'naturel'],
      },
      {
        name: 'Coca-Cola (33cl)',
        description: 'Boisson gazeuse fraîche',
        price: 500,
        category: 'boisson',
        imageUrl: 'https://ichef.bbci.co.uk/ace/ws/640/cpsprodpb/ec39/live/13305a10-de5f-11ef-a319-fb4e7360c4ec.png.webp',
        imagePublicId: 'cheft/coca',
        isAvailable: true,
        restaurant: restaurant._id,
        tags: ['boisson', 'gazeux'],
      },
      {
        name: 'Eau minérale (50cl)',
        description: 'Eau minérale naturelle fraîche',
        price: 300,
        category: 'boisson',
        imageUrl: 'https://tb-static.uber.com/prod/image-proc/processed_images/2721cfb41d0c4e4266dfd1c6c2280a70/fb86662148be855d931b37d6c1e5fcbe.jpeg',
        imagePublicId: 'cheft/eau',
        isAvailable: true,
        restaurant: restaurant._id,
        tags: ['boisson'],
      },

      // === DESSERTS ===
      {
        name: 'Beignets (4 pièces)',
        description: 'Beignets moelleux et dorés, parfumés à la vanille',
        price: 500,
        category: 'dessert',
        imageUrl: 'https://i.pinimg.com/474x/a7/4a/74/a74a74fe08baf488c18f2c118dc198fa.jpg',
        imagePublicId: 'cheft/beignets',
        isAvailable: true,
        restaurant: restaurant._id,
        preparationTime: 15,
        tags: ['dessert', 'sucré'],
      },
      {
        name: 'Akpan (Crème de maïs)',
        description: 'Dessert lacté à base de maïs fermenté, légèrement sucré et onctueux',
        price: 700,
        category: 'dessert',
        imageUrl: 'https://i.ytimg.com/vi/o9v9co-ohWc/maxresdefault.jpg',
        imagePublicId: 'cheft/akpan',
        isAvailable: true,
        restaurant: restaurant._id,
        tags: ['dessert', 'traditionnel'],
      },
      {
        name: 'Salade de fruits tropicaux',
        description: 'Mangue, ananas, papaye, banane et orange fraîches',
        price: 1000,
        category: 'dessert',
        imageUrl: 'https://africa-cuisine.com/wp-content/uploads/2023/02/meilleur-recette-africaine.jpeg',
        imagePublicId: 'cheft/salade-fruits',
        isAvailable: true,
        restaurant: restaurant._id,
        tags: ['dessert', 'fruits', 'santé'],
      },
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
