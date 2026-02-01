# 📚 Documentation des Endpoints API - LOMERESTO

**Base URL**: `http://localhost:5000/api`

---

## 🔐 AUTHENTIFICATION

### 1. Inscription
**POST** `/auth/register`

**Body** (JSON):
```json
{
  "name": "Jean Dupont",
  "phone": "90123456",           // OBLIGATOIRE - Format: 90123456, 22890123456, +22890123456
  "email": "jean@example.com",   // OPTIONNEL
  "password": "Password123!",
  "role": "client"               // client ou restaurant
}
```

**Réponse** (201):
```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Jean Dupont",
      "phone": "+22890123456",
      "email": "jean@example.com",
      "role": "client",
      "loyaltyPoints": 0
    }
  }
}
```

---

### 2. Connexion
**POST** `/auth/login`

**Body** (JSON) - **3 options possibles**:
```json
// Option 1: Avec téléphone (RECOMMANDÉ)
{
  "phone": "90123456",
  "password": "Password123!"
}

// Option 2: Avec identifier
{
  "identifier": "90123456",  // ou email
  "password": "Password123!"
}

// Option 3: Avec email (si fourni à l'inscription)
{
  "email": "jean@example.com",
  "password": "Password123!"
}
```

**Réponse** (200):
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Jean Dupont",
      "role": "client"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Erreurs**:
- 400: Données manquantes
- 401: Identifiants invalides
- 403: Compte inactif ou banni

---

### 3. Mon Profil
**GET** `/auth/profile`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "status": "success",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Jean Dupont",
      "phone": "+22890123456",
      "email": "jean@example.com",
      "role": "client",
      "loyaltyPoints": 450,
      "addresses": [...]
    }
  }
}
```

---

## 🍽️ MENU

### 1. Récupérer tous les plats
**GET** `/menu`

**Query Parameters** (optionnels):
```
?category=plat                    // plat, grillade, accompagnement, pack, boisson, dessert
?search=poulet                    // Recherche textuelle
?featured=true                    // Plats en vedette
?isAvailable=true                 // Plats disponibles
?restaurant=507f1f77bcf86cd799439011
```

**Exemple**:
```
GET /api/menu?category=plat&isAvailable=true
```

**Réponse** (200):
```json
{
  "success": true,
  "count": 15,
  "data": {
    "menuItems": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Riz sauce arachide",
        "description": "Riz blanc avec sauce arachide onctueuse...",
        "price": 1500,
        "category": "plat",
        "imageUrl": "https://res.cloudinary.com/...",
        "imagePublicId": "cheft/riz-sauce-arachide",
        "isAvailable": true,
        "isPack": false,
        "restaurant": {
          "_id": "507f1f77bcf86cd799439012",
          "name": "CHEF T",
          "logo": "https://..."
        },
        "preparationTime": 20,
        "tags": ["populaire", "traditionnel"]
      }
    ]
  }
}
```

---

### 2. Plats en vedette
**GET** `/menu/featured`

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "menuItems": [...]
  }
}
```

---

### 3. Détails d'un plat
**GET** `/menu/:id`

**Exemple**: `GET /api/menu/507f1f77bcf86cd799439011`

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "menuItem": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Poulet braisé complet",
      "description": "...",
      "price": 4500,
      "category": "grillade"
    }
  }
}
```

---

### 4. Créer un plat (Admin/Restaurant)
**POST** `/menu`

**Headers**:
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body** (FormData):
```
name: "Nouveau plat"
description: "Description..."
price: 2500
category: "plat"                  // plat, grillade, accompagnement, pack, boisson, dessert
image: [FILE]
preparationTime: 25
tags: ["nouveau", "épicé"]
isPack: false
packItems: []
```

**Réponse** (201):
```json
{
  "success": true,
  "data": {
    "menuItem": {...}
  }
}
```

---

### 5. Modifier un plat (Admin/Restaurant)
**PUT** `/menu/:id`

**Headers**:
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body**: Mêmes champs que POST (tous optionnels)

**Réponse** (200): Plat mis à jour

---

### 6. Supprimer un plat (Admin/Restaurant)
**DELETE** `/menu/:id`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (204): Pas de contenu

---

### 7. Toggle disponibilité (Admin/Restaurant)
**PATCH** `/menu/:id/availability`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "menuItem": {
      "_id": "...",
      "isAvailable": false
    }
  }
}
```

---

## 📦 COMMANDES

### 1. Créer une commande
**POST** `/orders`

**Headers**:
```
Authorization: Bearer <token>
```

**Body** (JSON) - **2 modes possibles**:

**Mode 1 : Géolocalisation automatique (RECOMMANDÉ)** ✨
```json
{
  "items": [
    {
      "menuItem": "507f1f77bcf86cd799439011",
      "quantity": 2
    }
  ],
  "deliveryAddress": {
    "gpsCoordinates": {
      "latitude": 6.1319,
      "longitude": 1.2228
    },
    "landmark": "Face à la pharmacie Sainte Rita, portail vert"
  },
  "paymentMethod": "cash"
}
```

**Mode 2 : Choix manuel de zone** 📍
```json
{
  "items": [
    {
      "menuItem": "507f1f77bcf86cd799439011",
      "quantity": 2
    }
  ],
  "deliveryAddress": {
    "gpsCoordinates": {
      "latitude": 6.1319,
      "longitude": 1.2228
    },
    "landmark": "Face à la pharmacie",
    "zone": "Hédzranawoé"  // Utilisé SEULEMENT si pas de GPS du restaurant
  },
  "paymentMethod": "cash"
}
```

**Réponse** (201):
```json
{
  "success": true,
  "message": "Commande créée avec succès",
  "data": {
    "order": {
      "_id": "507f1f77bcf86cd799439013",
      "orderNumber": "LFE260130-0001",
      "items": [...],
      "subtotal": 6000,
      "deliveryFee": 500,
      "total": 6500,
      "distance": 3.25,
      "estimatedDeliveryTime": 15,
      "deliveryAddress": {
        "gpsCoordinates": {
          "latitude": 6.1319,
          "longitude": 1.2228
        },
        "landmark": "Face à la pharmacie",
        "zone": "Hédzranawoé",
        "googleMapsUrl": "https://www.google.com/maps?q=6.1319,1.2228"
      },
      "status": "pending",
      "paymentMethod": "cash",
      "paymentStatus": "pending"
    }
  }
}
```

**💡 Règles de priorité** :
1. **GPS fourni** → Calcul automatique par distance (zone ignorée)
   - Distance calculée avec Haversine
   - Frais selon distance : 0-2km (500F), 2-4km (500F), 4-5km (700F), 5+km (1000F)
   - `googleMapsUrl` généré automatiquement
   - Temps de livraison estimé automatiquement

2. **GPS NON fourni** → Mode manuel obligatoire
   - `zone` devient **OBLIGATOIRE**
   - Frais selon zone fixe (500-1500 FCFA)
   - Pas de `googleMapsUrl`

3. **Landmark** → **TOUJOURS disponible et recommandé** 📝
   - Aide le livreur à trouver l'adresse exacte
   - Fonctionne avec les 2 modes

**⚠️ Erreurs possibles** :
- 400 : "Coordonnées GPS ou nom de zone requis" (si aucun des deux fourni)
- 400 : "Zone non trouvée" (mode manuel avec zone invalide)
- 404 : "Restaurant non trouvé"

---

### 2. Mes commandes
**GET** `/orders/my-orders`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "orderNumber": "ORD-20260130-001",
        "status": "delivered",
        "total": 6500,
        "createdAt": "2026-01-30T10:30:00.000Z",
        "items": [...]
      }
    ]
  }
}
```

---

### 3. Détails d'une commande
**GET** `/orders/:id`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "order": {
      "_id": "507f1f77bcf86cd799439013",
      "orderNumber": "ORD-20260130-001",
      "user": {
        "name": "Jean Dupont",
        "phone": "+22890123456"
      },
      "items": [
        {
          "menuItem": {
            "name": "Riz sauce arachide",
            "price": 1500,
            "imageUrl": "..."
          },
          "quantity": 2,
          "price": 1500
        }
      ],
      "status": "pending",
      "deliveryAddress": {...},
      "subtotal": 3000,
      "deliveryFee": 500,
      "total": 3500
    }
  }
}
```

---

### 4. Recommander
**POST** `/orders/:id/reorder`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (201): Nouvelle commande créée avec les mêmes articles

---

### 5. Annuler une commande
**PATCH** `/orders/:id/cancel`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "message": "Commande annulée",
  "data": {
    "order": {
      "status": "cancelled"
    }
  }
}
```

**Erreur** (400): Impossible d'annuler (déjà en livraison)

---

### 6. Toutes les commandes (Admin/Restaurant)
**GET** `/orders`

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
```
?status=pending    // pending, confirmed, preparing, delivering, delivered, cancelled
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "orders": [...]
  }
}
```

---

### 7. Mettre à jour le statut (Admin/Restaurant)
**PATCH** `/orders/:id/status`

**Headers**:
```
Authorization: Bearer <token>
```

**Body** (JSON):
```json
{
  "status": "confirmed"  // pending, confirmed, preparing, delivering, delivered, cancelled
}
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "order": {
      "status": "confirmed"
    }
  }
}
```

---

### 8. Statistiques du jour (Admin/Restaurant)
**GET** `/orders/stats/today`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "totalOrders": 45,
    "totalRevenue": 125000,
    "pendingOrders": 5,
    "completedOrders": 38
  }
}
```

---

## 👤 UTILISATEURS

### 1. Mon profil utilisateur
**GET** `/users/profile`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Jean Dupont",
      "phone": "+22890123456",
      "email": "jean@example.com",
      "loyaltyPoints": 450,
      "addresses": [...]
    }
  }
}
```

---

### 2. Mes points de fidélité
**GET** `/users/loyalty-points`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "points": 450
  }
}
```

---

### 3. Ajouter une adresse
**POST** `/users/addresses`

**Headers**:
```
Authorization: Bearer <token>
```

**Body** (JSON):
```json
{
  "label": "Maison",
  "gpsCoordinates": {
    "latitude": 6.1319,
    "longitude": 1.2228
  },
  "landmark": "Face à la pharmacie",
  "zone": "Hédzranawoé"
}
```

**Réponse** (201):
```json
{
  "success": true,
  "message": "Adresse ajoutée",
  "data": {
    "user": {
      "addresses": [...]
    }
  }
}
```

---

### 4. Modifier une adresse
**PUT** `/users/addresses/:id`

**Headers**:
```
Authorization: Bearer <token>
```

**Body** (JSON):
```json
{
  "label": "Bureau",
  "landmark": "Nouveau point de repère",
  "zone": "Tokoin"
}
```

**Réponse** (200): Adresse mise à jour

---

### 5. Supprimer une adresse
**DELETE** `/users/addresses/:id`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "message": "Adresse supprimée"
}
```

---

## 📍 ZONES DE LIVRAISON

### 1. Toutes les zones
**GET** `/zones`

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "zones": [
      {
        "_id": "507f1f77bcf86cd799439014",
        "name": "Hédzranawoé",
        "deliveryFee": 500,
        "isActive": true
      },
      {
        "_id": "507f1f77bcf86cd799439015",
        "name": "Adidogomé",
        "deliveryFee": 1000,
        "isActive": true
      }
    ]
  }
}
```

---

### 2. Calculer frais de livraison
**POST** `/zones/calculate-fee`

**Body** (JSON):
```json
{
  "zone": "Hédzranawoé"    // Accepte aussi "zoneName"
}
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "deliveryFee": 500
  }
}
```

**Erreur** (404):
```json
{
  "success": false,
  "message": "Zone non trouvée"
}
```

---

### 2b. Calculer frais par distance GPS ⭐ **NOUVEAU**
**POST** `/zones/calculate-fee-by-distance`

**Description**: Calcule automatiquement les frais de livraison en fonction de la distance entre le restaurant et le client (formule Haversine).

**Body** (JSON):
```json
{
  "latitude": 6.1319,
  "longitude": 1.2228,
  "restaurantId": "507f1f77bcf86cd799439012"  // Optionnel (CHEF T par défaut)
}
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "distance": 3.25,
    "deliveryFee": 500,
    "googleMapsUrl": "https://www.google.com/maps?q=6.1319,1.2228",
    "estimatedDeliveryTime": 15,
    "restaurant": {
      "name": "CHEF T",
      "location": {
        "latitude": 6.220774714751154,
        "longitude": 1.194608549851822
      }
    }
  }
}
```

**Tarification par distance**:
- **0-2 km** : 500 FCFA
- **2-4 km** : 500 FCFA  
- **4-5 km** : 700 FCFA
- **5+ km** : 1000 FCFA

**Exemple d'utilisation frontend**:
```typescript
// 1. Récupérer la position du client
navigator.geolocation.getCurrentPosition(async (position) => {
  const { latitude, longitude } = position.coords;
  
  // 2. Calculer les frais
  const response = await api.post('/zones/calculate-fee-by-distance', {
    latitude,
    longitude
  });
  
  const { distance, deliveryFee, googleMapsUrl } = response.data.data;
  
  // 3. Afficher au client
  console.log(`📍 Vous êtes à ${distance} km`);
  console.log(`💰 Frais de livraison: ${deliveryFee} FCFA`);
});
```

---

### 3. Créer une zone (Admin/Restaurant)
**POST** `/zones`

**Headers**:
```
Authorization: Bearer <token>
```

**Body** (JSON):
```json
{
  "name": "Nyékonakpoè",
  "deliveryFee": 1200,
  "isActive": true
}
```

**Réponse** (201):
```json
{
  "success": true,
  "data": {
    "zone": {
      "_id": "...",
      "name": "Nyékonakpoè",
      "deliveryFee": 1200,
      "isActive": true
    }
  }
}
```

---

### 4. Modifier une zone (Admin/Restaurant)
**PUT** `/zones/:id`

**Headers**:
```
Authorization: Bearer <token>
```

**Body** (JSON):
```json
{
  "name": "Nyékonakpoè",
  "deliveryFee": 1300,
  "isActive": true
}
```

**Réponse** (200): Zone mise à jour

---

### 5. Supprimer une zone (Admin/Restaurant)
**DELETE** `/zones/:id`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (204): Pas de contenu

---

## 👨‍💼 ADMIN

### 1. Statistiques dashboard
**GET** `/admin/dashboard/stats`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "totalOrders": 1250,
    "totalRevenue": 3500000,
    "totalUsers": 450,
    "pendingOrders": 12,
    "todayOrders": 45,
    "todayRevenue": 125000,
    "averageOrderValue": 2800,
    "topSellingItems": [...]
  }
}
```

---

### 2. Tous les utilisateurs
**GET** `/admin/users`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "_id": "...",
        "name": "Jean Dupont",
        "phone": "+22890123456",
        "role": "client",
        "isBanned": false,
        "loyaltyPoints": 450
      }
    ]
  }
}
```

---

### 3. Bannir un utilisateur
**PATCH** `/admin/users/:id/ban`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "message": "Utilisateur banni",
  "data": {
    "user": {
      "isBanned": true
    }
  }
}
```

---

### 4. Débannir un utilisateur
**PATCH** `/admin/users/:id/unban`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "message": "Utilisateur débanni",
  "data": {
    "user": {
      "isBanned": false
    }
  }
}
```

---

### 5. Générer PDF de commande
**GET** `/admin/orders/:id/pdf`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200): Fichier PDF (application/pdf)

---

### 6. Top 5 clients (Saison)
**GET** `/admin/top-clients`

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
```
?limit=5    // Par défaut 5
```

**Réponse** (200):
```json
{
  "success": true,
  "count": 5,
  "data": {
    "topClients": [
      {
        "_id": "...",
        "name": "Amavi Koffi",
        "phone": "+22890123456",
        "seasonPoints": 42,
        "loyaltyPoints": 250
      },
      {
        "_id": "...",
        "name": "Kokou Mensah",
        "phone": "+22890345678",
        "seasonPoints": 35,
        "loyaltyPoints": 420
      }
    ]
  }
}
```

---

### 7. Classement complet
**GET** `/admin/leaderboard`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200): Tous les clients classés par `seasonPoints`

---

### 8. Réinitialiser points de saison
**POST** `/admin/reset-season`

**Headers**:
```
Authorization: Bearer <token>
```

**Réponse** (200):
```json
{
  "success": true,
  "message": "Points de saison réinitialisés avec succès",
  "data": {
    "clientsUpdated": 45
  }
}
```

**Note**: Remet à zéro les `seasonPoints` de tous les clients. Les `loyaltyPoints` (total à vie) restent intacts.

---

## 🔧 CONFIGURATION AXIOS (Frontend)

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## 📱 EXEMPLES D'UTILISATION

### Connexion et stockage du token
```typescript
import api from './api';

const login = async (phone: string, password: string) => {
  try {
    const response = await api.post('/auth/login', { phone, password });
    const { token, user } = response.data.data;
    
    // Stocker le token
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    return user;
  } catch (error) {
    console.error('Erreur de connexion:', error);
    throw error;
  }
};
```

### Récupérer le menu avec filtres
```typescript
const getMenu = async (category?: string) => {
  try {
    const params = category ? { category } : {};
    const response = await api.get('/menu', { params });
    return response.data.data.menuItems;
  } catch (error) {
    console.error('Erreur menu:', error);
    throw error;
  }
};
```

### Créer une commande
```typescript
const createOrder = async (orderData: any) => {
  try {
    const response = await api.post('/orders', orderData);
    return response.data.data.order;
  } catch (error) {
    console.error('Erreur commande:', error);
    throw error;
  }
};
```

### Upload d'image (FormData)
```typescript
const createMenuItem = async (formData: FormData) => {
  try {
    const response = await api.post('/menu', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data.menuItem;
  } catch (error) {
    console.error('Erreur création plat:', error);
    throw error;
  }
};
```

---

## 🔒 RÔLES ET PERMISSIONS

| Endpoint | Client | Restaurant | Admin |
|----------|--------|------------|-------|
| GET /menu | ✅ | ✅ | ✅ |
| POST /menu | ❌ | ✅ | ✅ |
| POST /orders | ✅ | ❌ | ❌ |
| GET /orders (toutes) | ❌ | ✅ | ✅ |
| PATCH /orders/:id/status | ❌ | ✅ | ✅ |
| POST /zones | ❌ | ✅ | ✅ |
| GET /admin/dashboard/stats | ❌ | ✅ | ✅ |
| PATCH /admin/users/:id/ban | ❌ | ✅ | ✅ |

---

## 📊 CODES DE STATUT

- **200**: OK - Requête réussie
- **201**: Created - Ressource créée
- **204**: No Content - Suppression réussie
- **400**: Bad Request - Données invalides
- **401**: Unauthorized - Token manquant/invalide
- **403**: Forbidden - Accès refusé (permissions)
- **404**: Not Found - Ressource introuvable
- **500**: Internal Server Error - Erreur serveur

---

## 🎯 CATÉGORIES DE MENU

- **`plat`** - Plats traditionnels (riz, fufu, pâte)
- **`grillade`** - Poulet braisé, poisson, brochettes
- **`accompagnement`** - Alloco, atiéké, salade
- **`pack`** - Menus famille, déjeuner express
- **`boisson`** - Bissap, gnamankoudji, sodas
- **`dessert`** - Beignets, akpan, fruits

---

## 📞 NOTES IMPORTANTES

1. **Authentification par téléphone**: Le système privilégie le téléphone comme identifiant principal (contexte Togo)
2. **Formats de téléphone acceptés**: `90123456`, `22890123456`, `+22890123456`, `0022890123456`
3. **Points de fidélité**: 
   - **1 point = 5 000 FCFA** de commande
   - **Double compteur**: `loyaltyPoints` (total à vie) + `seasonPoints` (réinitialisable)
   - Exemple: Commande de 10 000 FCFA = 2 points ajoutés aux deux compteurs
4. **Paiement**: Uniquement **cash** (paiement à la livraison)
5. **Géolocalisation automatique** ⭐ **NOUVEAU**: 
   - Le système calcule automatiquement la distance avec la **formule de Haversine**
   - Frais calculés par distance : 0-2km (500F), 2-4km (500F), 4-5km (700F), 5km+ (1000F)
   - **Lien Google Maps** généré automatiquement pour le livreur
   - **Temps de livraison estimé** calculé automatiquement
   - Mode hybride : géolocalisation auto + choix manuel de zone (fallback)
6. **WebSocket**: Notifications en temps réel sur `/socket.io` (JWT dans `auth.token`)
7. **Images**: Upload via Cloudinary (max 5MB, formats: jpg, png, webp)
8. **Zones**: 9 zones à Lomé avec frais de livraison de 500 à 1500 FCFA (mode manuel)

---

**Documentation générée le**: 1er février 2026  
**Version API**: 1.1.0  
**Contact**: Bénit EDOUH-SEWA - Fullstack Developer
