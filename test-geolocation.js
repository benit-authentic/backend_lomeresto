/**
 * Script de test pour la géolocalisation et le calcul des frais de livraison
 */

const testLocations = [
  {
    name: 'Client proche (Hédzranawoé)',
    latitude: 6.1319,
    longitude: 1.2228,
    expectedDistance: '~1 km',
    expectedFee: 500,
  },
  {
    name: 'Client moyen (Adidogomé)',
    latitude: 6.1756,
    longitude: 1.2156,
    expectedDistance: '~5-6 km',
    expectedFee: 1000,
  },
  {
    name: 'Client Tokoin',
    latitude: 6.1456,
    longitude: 1.2456,
    expectedDistance: '~2-3 km',
    expectedFee: 500,
  },
  {
    name: 'Client Bè',
    latitude: 6.1089,
    longitude: 1.2389,
    expectedDistance: '~2 km',
    expectedFee: 500,
  },
  {
    name: 'Client loin (Agoè)',
    latitude: 6.2089,
    longitude: 1.2456,
    expectedDistance: '~9-10 km',
    expectedFee: 1000,
  },
];

async function testGeolocation() {
  console.log('🧪 Test de la géolocalisation et calcul des frais\n');
  console.log('📍 Restaurant CHEF T: 6.1256, 1.2319 (Hédzranawoé)\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  for (const location of testLocations) {
    try {
      const response = await fetch('http://localhost:5000/api/zones/calculate-fee-by-distance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude: location.latitude,
          longitude: location.longitude,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const { distance, deliveryFee, estimatedDeliveryTime, googleMapsUrl } = data.data;

        console.log(`📍 ${location.name}`);
        console.log(`   Coordonnées: ${location.latitude}, ${location.longitude}`);
        console.log(`   Distance calculée: ${distance} km (attendu: ${location.expectedDistance})`);
        console.log(`   Frais: ${deliveryFee} FCFA (attendu: ${location.expectedFee} FCFA)`);
        console.log(`   Temps estimé: ${estimatedDeliveryTime} minutes`);
        console.log(`   Google Maps: ${googleMapsUrl}`);
        
        // Vérification
        const feeCorrect = deliveryFee === location.expectedFee;
        console.log(`   ✅ ${feeCorrect ? 'CORRECT' : '⚠️  À VÉRIFIER'}\n`);
      } else {
        console.log(`❌ Erreur pour ${location.name}: ${data.message}\n`);
      }
    } catch (error) {
      console.log(`❌ Erreur réseau pour ${location.name}: ${error.message}\n`);
    }
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('📊 TARIFICATION');
  console.log('   0-2 km  : 500 FCFA');
  console.log('   2-4 km  : 500 FCFA');
  console.log('   4-5 km  : 700 FCFA');
  console.log('   5+ km   : 1000 FCFA\n');
}

// Attendre que le serveur soit prêt
setTimeout(() => {
  testGeolocation().catch(console.error);
}, 2000);
