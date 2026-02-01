# 📍 Système de Géolocalisation et Frais de Livraison

## 🎯 Principe de priorité

### **GPS fourni = GPS PRIORITAIRE**
Le système utilise **UNIQUEMENT** le calcul par distance GPS et ignore complètement la zone même si elle est fournie.

```
Client envoie:
{
  "gpsCoordinates": { "latitude": 6.1319, "longitude": 1.2228 },
  "zone": "Agoè"  ← IGNORÉ !
}

Résultat:
- Distance calculée: 3.2 km
- Frais: 500 FCFA (selon distance)
- Zone "Agoè" n'est PAS utilisée pour le calcul
```

### **GPS NON fourni = Mode manuel**
Le système exige le nom de la zone et utilise les frais fixes.

```
Client envoie:
{
  "gpsCoordinates": { "latitude": 6.1319, "longitude": 1.2228 },
  "zone": "Hédzranawoé"  ← OBLIGATOIRE
}

Résultat:
- Frais: 500 FCFA (selon zone fixe)
- Pas de calcul de distance
- Pas de lien Google Maps
```

---

## 🔀 Les 2 modes de fonctionnement

### Mode 1 : **Géolocalisation automatique** ⭐ RECOMMANDÉ

**Quand l'utiliser** :
- Client autorise la géolocalisation sur le site
- Restaurant a ses coordonnées GPS configurées

**Avantages** :
- ✅ Frais **justes** calculés selon distance réelle
- ✅ Lien **Google Maps** automatique pour le livreur
- ✅ Temps de livraison **estimé** automatiquement
- ✅ **Plus simple** pour le client (pas besoin de chercher sa zone)

**Exemple de requête** :
```json
{
  "deliveryAddress": {
    "gpsCoordinates": {
      "latitude": 6.1319,
      "longitude": 1.2228
    },
    "landmark": "Face à la pharmacie Sainte Rita"
  }
}
```

**Ce qui se passe** :
1. Backend récupère les coordonnées du restaurant : `6.220774714751154, 1.194608549851822`
2. Calcul Haversine : Distance = `3.25 km`
3. Tarification : `3.25 km` → Palier 2-4 km → **500 FCFA**
4. Génération lien : `https://www.google.com/maps?q=6.1319,1.2228`
5. Estimation : `15 minutes` de livraison

---

### Mode 2 : **Choix manuel de zone** 📍

**Quand l'utiliser** :
- Client refuse la géolocalisation
- Restaurant n'a pas ses coordonnées GPS
- Backup/Fallback

**Avantages** :
- ✅ Fonctionne **sans GPS**
- ✅ **Simple** et prévisible

**Inconvénients** :
- ❌ Frais **moins justes** (fixes par zone)
- ❌ Pas de lien Google Maps automatique
- ❌ Pas d'estimation de temps

**Exemple de requête** :
```json
{
  "deliveryAddress": {
    "gpsCoordinates": {
      "latitude": 6.1319,
      "longitude": 1.2228
    },
    "landmark": "Face à la pharmacie",
    "zone": "Hédzranawoé"  // OBLIGATOIRE en mode manuel
  }
}
```

**Ce qui se passe** :
1. Backend cherche la zone "Hédzranawoé"
2. Récupère les frais fixes : **500 FCFA**
3. Pas de calcul de distance
4. Pas de lien Google Maps

---

## 🏠 Le Landmark (Point de repère)

**Toujours disponible et FORTEMENT recommandé** dans les 2 modes !

**Exemples de bons landmarks** :
- ✅ "Face à la pharmacie Sainte Rita, portail vert"
- ✅ "À côté de l'église catholique, maison rose 2 étages"
- ✅ "Carrefour Nyékonakpoè, 3ème maison à droite"

**Pourquoi c'est important** :
- GPS donne la position générale
- Landmark aide à trouver l'adresse **exacte**
- Surtout utile dans les quartiers sans numérotation

---

## 📊 Tarification par distance (Mode GPS)

| Distance | Frais FCFA | Temps estimé |
|----------|------------|--------------|
| 0 - 2 km | 500 | ~10 min |
| 2 - 4 km | 500 | ~15 min |
| 4 - 5 km | 700 | ~20 min |
| 5+ km | 1000 | ~25+ min |

**Calcul du temps** : Vitesse moyenne 20 km/h (trafic inclus) + 5 min préparation

---

## 🔧 Pour le développeur frontend

### Étape 1 : Demander la géolocalisation

```javascript
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      // Utiliser ces coordonnées
      calculateDeliveryFee(latitude, longitude);
    },
    (error) => {
      // L'utilisateur a refusé → Mode manuel
      showZoneSelector();
    }
  );
} else {
  // Navigateur ne supporte pas → Mode manuel
  showZoneSelector();
}
```

### Étape 2 : Calculer les frais AVANT la commande

```javascript
const calculateDeliveryFee = async (lat, lng) => {
  const response = await api.post('/zones/calculate-fee-by-distance', {
    latitude: lat,
    longitude: lng
  });
  
  const { distance, deliveryFee, estimatedDeliveryTime } = response.data.data;
  
  // Afficher au client AVANT qu'il commande
  setDeliveryInfo({
    distance,
    fee: deliveryFee,
    time: estimatedDeliveryTime
  });
};
```

### Étape 3 : Créer la commande

```javascript
const createOrder = async (orderData) => {
  // Mode GPS
  const order = {
    items: [...],
    deliveryAddress: {
      gpsCoordinates: {
        latitude: userLat,
        longitude: userLng
      },
      landmark: userLandmark  // Toujours demander !
    },
    paymentMethod: 'cash'
  };
  
  await api.post('/orders', order);
};
```

---

## 🎨 Exemple d'UI recommandée

```
┌─────────────────────────────────────┐
│ 📍 Adresse de livraison             │
├─────────────────────────────────────┤
│                                     │
│ ( ) 🗺️ Utiliser ma position        │
│     GPS (RECOMMANDÉ)                │
│                                     │
│ ( ) 📝 Choisir ma zone              │
│     manuellement                    │
│                                     │
│ [Si GPS sélectionné:]               │
│ ┌─────────────────────────────┐    │
│ │ 📍 Vous êtes à 3.2 km       │    │
│ │ 💰 Frais: 500 FCFA          │    │
│ │ ⏱️ Temps estimé: 15 min     │    │
│ └─────────────────────────────┘    │
│                                     │
│ 🏠 Point de repère (recommandé):   │
│ ┌─────────────────────────────┐    │
│ │ Face à la pharmacie...      │    │
│ └─────────────────────────────┘    │
│                                     │
│ [Commander]                         │
└─────────────────────────────────────┘
```

---

## ✅ Checklist pour le restaurant

Pour activer la géolocalisation automatique, le restaurant doit avoir :

1. ✅ Coordonnées GPS configurées dans la base de données
2. ✅ `location.latitude` et `location.longitude` renseignés
3. ✅ Restaurant actif (`isActive: true`)

**Sans ces coordonnées** → Le système utilise automatiquement le mode manuel (zones fixes)

---

**Créé le** : 1er février 2026  
**Version** : 1.0  
**Auteur** : Bénit EDOUH-SEWA
