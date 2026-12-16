<div align="center">

# 🍽️ Lom Express Eats — Backend

### API de commande et de livraison de repas, personnalisable par restaurant

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-5.2-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-9.1-green.svg)](https://www.mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.8-black.svg)](https://socket.io/)
[Installation](#-installation) • [Configuration](#️-configuration) • [Documentation](#-documentation) • [API Routes](#️-routes-api) • [Support](#-support)

</div>

---

## 📖 À propos

**Lom Express Eats** est une solution web de commande et de livraison de repas conçue pour être personnalisée et déployée indépendamment par différents restaurants. Ce dépôt contient l'API backend d'un socle réutilisable pour les commandes, les menus, les clients, les livraisons en temps réel et la fidélité.

Chaque déploiement est configuré pour un restaurant. L'API fournit notamment :

- 🔐 Authentification JWT multi-rôles (Client, Restaurant, Admin)
- 📱 Connexion par téléphone (adapté au Togo) avec email optionnel
- 🍕 Gestion complète du menu avec upload d'images optimisées
- 📦 Système de commandes en temps réel avec Socket.io
- 💳 Calcul automatique des frais de livraison par zone GPS
- ⭐ Programme de fidélité avec accumulation de points
- 📄 Génération automatique de reçus PDF
- 📊 Dashboard administrateur avec statistiques détaillées
- 🔔 Notifications push en temps réel
- 🛡️ Système anti-fraude avec gestion de bannissement

---

## 🚀 Tech Stack

<table>
  <tr>
    <td align="center" width="96">
      <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/typescript/typescript-original.svg" width="48" height="48" alt="TypeScript" />
      <br>TypeScript
    </td>
    <td align="center" width="96">
      <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/nodejs/nodejs-original.svg" width="48" height="48" alt="Node.js" />
      <br>Node.js
    </td>
    <td align="center" width="96">
      <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/express/express-original.svg" width="48" height="48" alt="Express" />
      <br>Express
    </td>
    <td align="center" width="96">
      <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/mongodb/mongodb-original.svg" width="48" height="48" alt="MongoDB" />
      <br>MongoDB
    </td>
    <td align="center" width="96">
      <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/socketio/socketio-original.svg" width="48" height="48" alt="Socket.io" />
      <br>Socket.io
    </td>
  </tr>
</table>

**Backend:** Node.js 18+, Express 5.2, TypeScript 5.3, ES Modules  
**Database:** MongoDB 9.1 avec Mongoose  
**Auth:** JWT (jsonwebtoken), bcryptjs  
**Real-time:** Socket.io 4.8  
**Storage:** Cloudinary (images), Sharp (compression)  
**PDF:** PDFKit  
**Documentation:** Swagger/OpenAPI 3.0

---

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- **Node.js** >= 18.0.0 ([Télécharger](https://nodejs.org/))
- **npm** ou **yarn**
- **MongoDB Atlas** ou MongoDB local ([S'inscrire](https://www.mongodb.com/cloud/atlas))
- **Compte Cloudinary** ([Créer un compte](https://cloudinary.com/))
- **Git** ([Télécharger](https://git-scm.com/))

---

## 🔧 Installation

### 1. Cloner le repository

```bash
git clone https://github.com/benit-authentic/backend_lomeresto.git
cd backend_lomeresto
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration de l'environnement

Créez un fichier `.env` à la racine du projet :

```bash
cp .env.example .env
```

Remplissez les variables d'environnement dans `.env` :

```env
# Server
NODE_ENV=development
PORT=5000

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Client URL (CORS)
CLIENT_URL=http://localhost:5173

# WhatsApp Business (optionnel)
WHATSAPP_BUSINESS_NUMBER=+22890123456
```

> ⚠️ **Important:** Ne committez jamais le fichier `.env` ! Il est déjà dans `.gitignore`.

### 4. Lancer le serveur

```bash
# Mode développement avec hot-reload
npm run dev

# Build pour production
npm run build

# Lancer en production
npm start

# Seed de données de test (optionnel)
npm run seed
```

Le serveur démarre sur `http://localhost:5000` 🚀

---

## ⚙️ Configuration

### Variables d'environnement détaillées

| Variable | Description | Exemple |
|----------|-------------|---------|
| `NODE_ENV` | Environnement d'exécution | `development` \| `production` |
| `PORT` | Port du serveur | `5000` |
| `MONGODB_URI` | URI de connexion MongoDB | `mongodb+srv://...` |
| `JWT_SECRET` | Clé secrète JWT (min. 32 caractères) | `your_secret_key` |
| `JWT_EXPIRE` | Durée de validité du token | `7d` (7 jours) |
| `CLOUDINARY_*` | Credentials Cloudinary | Depuis votre dashboard |
| `CLIENT_URL` | URL du frontend (CORS) | `http://localhost:5173` |

---

## 📚 Documentation

### 📄 Swagger/OpenAPI

Une documentation interactive complète de l'API est disponible via Swagger UI :

```
http://localhost:5000/api-docs
```

**Fonctionnalités Swagger :**
- 🔍 Exploration interactive de tous les endpoints
- 🧪 Testeur de requêtes intégré
- 🔐 Authentification JWT intégrée
- 📋 Schémas de données détaillés
- 💾 Export au format OpenAPI 3.0

### 📖 Guides détaillés

La documentation interactive des routes est disponible sur `http://localhost:5000/api-docs` après le démarrage du serveur. Le frontend associé est dans le dépôt [lom-express-eats](https://github.com/benit-authentic/lom-express-eats).

---

## 📁 Structure du Projet

```
lomeresto/
├── src/
│   ├── config/              # Configuration (DB, Cloudinary, Socket, Swagger)
│   │   ├── database.ts
│   │   ├── cloudinary.ts
│   │   ├── socket.ts
│   │   └── swagger.ts
│   ├── controllers/         # Logique métier des routes
│   │   ├── auth.controller.ts
│   │   ├── menu.controller.ts
│   │   ├── order.controller.ts
│   │   ├── user.controller.ts
│   │   ├── admin.controller.ts
│   │   └── zone.controller.ts
│   ├── middleware/          # Middlewares Express
│   │   ├── auth.ts          # Vérification JWT
│   │   ├── admin.ts         # Restriction par rôle
│   │   ├── upload.ts        # Multer + validation
│   │   └── errorHandler.ts # Gestion globale des erreurs
│   ├── models/              # Modèles Mongoose
│   │   ├── User.ts
│   │   ├── MenuItem.ts
│   │   ├── Order.ts
│   │   ├── Restaurant.ts
│   │   └── Zone.ts
│   ├── routes/              # Routes Express
│   │   ├── auth.routes.ts
│   │   ├── menu.routes.ts
│   │   ├── order.routes.ts
│   │   ├── user.routes.ts
│   │   ├── admin.routes.ts
│   │   └── zone.routes.ts
│   ├── services/            # Couche de services
│   │   ├── imageService.ts      # Compression + upload Cloudinary
│   │   ├── pdfService.ts        # Génération de PDFs
│   │   ├── pointsService.ts     # Calcul des points de fidélité
│   │   └── notificationService.ts # Notifications Socket.io
│   ├── socket/              # Gestionnaires WebSocket
│   │   └── handlers.ts
│   ├── types/               # Types TypeScript
│   │   └── index.ts
│   ├── utils/               # Utilitaires
│   │   ├── jwt.ts
│   │   ├── validators.ts
│   │   └── constants.ts
│   ├── server.ts            # Point d'entrée
│   └── seed.ts              # Données de test
├── uploads/                 # Dossier temporaire (git ignored)
├── .env                     # Variables d'environnement (git ignored)
├── .env.example             # Template des variables
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🛣️ Routes API

### 🔐 Authentification (`/api/auth`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `POST` | `/register` | Inscription (téléphone obligatoire, email optionnel) | ❌ |
| `POST` | `/login` | Connexion (téléphone ou email) | ❌ |
| `GET` | `/profile` | Profil utilisateur | ✅ |

**📝 Note:** L'inscription requiert un **numéro de téléphone togolais** (obligatoire) et l'**email est optionnel**. La connexion peut se faire par téléphone (recommandé) ou email si fourni.

### 🍽️ Menu (`/api/menu`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/` | Liste des plats | ❌ |
| `GET` | `/featured` | Plats en vedette | ❌ |
| `GET` | `/:id` | Détails d'un plat | ❌ |
| `POST` | `/` | Créer un plat | ✅ Admin/Restaurant |
| `PUT` | `/:id` | Modifier un plat | ✅ Admin/Restaurant |
| `DELETE` | `/:id` | Supprimer un plat | ✅ Admin/Restaurant |
| `PATCH` | `/:id/availability` | Toggle disponibilité | ✅ Admin/Restaurant |

### 📦 Commandes (`/api/orders`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `POST` | `/` | Créer une commande | ✅ Client |
| `GET` | `/my-orders` | Mes commandes | ✅ Client |
| `GET` | `/:id` | Détails d'une commande | ✅ |
| `POST` | `/:id/reorder` | Recommander | ✅ Client |
| `PATCH` | `/:id/cancel` | Annuler une commande | ✅ Client |
| `GET` | `/` | Toutes les commandes | ✅ Admin |
| `PATCH` | `/:id/status` | Modifier le statut | ✅ Admin/Restaurant |
| `GET` | `/stats/today` | Statistiques du jour | ✅ Admin |

### 👤 Utilisateurs (`/api/users`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/profile` | Mon profil | ✅ |
| `GET` | `/loyalty-points` | Mes points de fidélité | ✅ Client |
| `POST` | `/addresses` | Ajouter une adresse | ✅ |
| `PUT` | `/addresses/:id` | Modifier une adresse | ✅ |
| `DELETE` | `/addresses/:id` | Supprimer une adresse | ✅ |

### 🛡️ Administration (`/api/admin`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/dashboard/stats` | Statistiques complètes | ✅ Admin/Restaurant |
| `GET` | `/users` | Liste des utilisateurs | ✅ Admin/Restaurant |
| `PATCH` | `/users/:id/ban` | Bannir un utilisateur | ✅ Admin/Restaurant |
| `PATCH` | `/users/:id/unban` | Débannir | ✅ Admin/Restaurant |
| `GET` | `/orders/:id/pdf` | Générer PDF de commande | ✅ Admin/Restaurant |

### 🗺️ Zones de livraison (`/api/zones`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/` | Liste des zones | ❌ |
| `POST` | `/calculate-fee` | Calculer frais de livraison | ❌ |
| `POST` | `/` | Créer une zone | ✅ Admin/Restaurant |
| `PUT` | `/:id` | Modifier une zone | ✅ Admin/Restaurant |
| `DELETE` | `/:id` | Supprimer une zone | ✅ Admin/Restaurant |

---

## 🔌 WebSocket Events (Socket.io)

### 📡 Événements serveur → client

| Event | Description | Payload |
|-------|-------------|---------|
| `new-order` | Nouvelle commande (→ restaurant) | `{ orderId, clientName, items, total }` |
| `order-status-update` | Changement de statut (→ client) | `{ orderId, status }` |
| `admin-notification` | Notification admin | `{ type, message, data }` |

### 📤 Événements client → serveur

| Event | Description | Payload |
|-------|-------------|---------|
| `ping` | Maintenir la connexion | - |
| `disconnect` | Déconnexion | - |

**Authentification Socket.io :** Le token JWT doit être fourni lors de la connexion :

```typescript
const socket = io('http://localhost:5000', {
  auth: { token: 'votre-jwt-token' }
});
```

---

## 🔐 Authentification & Autorisation

### JWT (JSON Web Tokens)

L'API utilise JWT pour sécuriser les endpoints. Après connexion, incluez le token dans le header :

```http
Authorization: Bearer <votre-token-jwt>
```

### Exemples d'utilisation

**Inscription (téléphone obligatoire, email optionnel) :**
```json
POST /api/auth/register
{
  "name": "Jean Dupont",
  "phone": "90123456",
  "password": "Password123!",
  "email": "jean@example.com"  // Optionnel
}
```

**Connexion par téléphone (recommandé) :**
```json
POST /api/auth/login
{
  "phone": "90123456",
  "password": "Password123!"
}
```

**Connexion par email (si fourni à l'inscription) :**
```json
POST /api/auth/login
{
  "email": "jean@example.com",
  "password": "Password123!"
}
```

### Rôles utilisateurs

| Rôle | Permissions |
|------|-------------|
| `client` | Passer des commandes, gérer son profil, voir ses points de fidélité, gérer ses adresses |
| `restaurant` | Gérer le menu, voir toutes les commandes, modifier les statuts, gérer les zones de livraison, bannir des clients, générer des factures PDF, accès au dashboard |
| `admin` | Accès complet (mêmes permissions que restaurant + gestion technique) |

**🏪 Note:** Le système est conçu pour un **mono-restaurant**. Le rôle `restaurant` est le propriétaire qui gère tout de manière autonome.

---

## 🌟 Fonctionnalités principales

<table>
  <tr>
    <td>✅ <strong>Authentification JWT</strong></td>
    <td>Sécurité renforcée avec tokens signés</td>
  </tr>
  <tr>
    <td>✅ <strong>Upload d'images</strong></td>
    <td>Cloudinary + compression Sharp</td>
  </tr>
  <tr>
    <td>✅ <strong>Points de fidélité</strong></td>
    <td>Système double compteur: 1 point = 5 000 FCFA (total à vie + saison)</td>
  </tr>
  <tr>
    <td>✅ <strong>Notifications temps réel</strong></td>
    <td>Socket.io pour les mises à jour instantanées</td>
  </tr>
  <tr>
    <td>✅ <strong>Génération de PDF</strong></td>
    <td>Reçus de livraison automatiques avec PDFKit</td>
  </tr>
  <tr>
    <td>✅ <strong>Zones de livraison</strong></td>
    <td>Calcul GPS des frais par zone géographique</td>
  </tr>
  <tr>
    <td>✅ <strong>Dashboard admin</strong></td>
    <td>Statistiques détaillées et gestion centralisée</td>
  </tr>
  <tr>
    <td>✅ <strong>Anti-fraude</strong></td>
    <td>Système de bannissement d'utilisateurs</td>
  </tr>
  <tr>
    <td>✅ <strong>ES Modules</strong></td>
    <td>TypeScript moderne avec NodeNext</td>
  </tr>
  <tr>
    <td>✅ <strong>Documentation Swagger</strong></td>
    <td>API interactive testable en ligne</td>
  </tr>
</table>

---

## 🧪 Scripts disponibles

```bash
# Développement avec hot-reload
npm run dev

# Build TypeScript → JavaScript
npm run build

# Démarrer en production
npm start

# Seed la base de données (données de test)
npm run seed

# Linter + Formatter (si configuré)
npm run lint
npm run format
```

---

## 🐳 Docker (Optionnel)

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 5000
CMD ["node", "dist/server.js"]
```

```bash
docker build -t lome-food-express-api .
docker run -p 5000:5000 --env-file .env lome-food-express-api
```

---

## 🚢 Déploiement

### Render / Railway / Heroku

1. Connectez votre repo GitHub
2. Configurez les variables d'environnement
3. Build command: `npm run build`
4. Start command: `npm start`

### Variables d'environnement à configurer en production :

- `NODE_ENV=production`
- Toutes les variables du `.env.example`

---

## 🤝 Contribution

Les contributions sont les bienvenues ! 

1. Fork le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

---

## 📝 License

Le fichier `package.json` déclare la licence ISC, mais ce dépôt ne contient pas de fichier de licence. Sa visibilité publique ne constitue pas à elle seule une autorisation de réutilisation ou de redistribution.

---

## 👨‍💻 Auteur

**Bénit EDOUH-SEWA**  
💻 Développeur Fullstack Web & Mobile  
🌍 Lomé, Togo

---

<div align="center">

**⭐ Si ce projet vous plaît, n'hésitez pas à lui donner une étoile !**

Made with ❤️ in Togo 🇹🇬

</div>
