import swaggerJsdoc from 'swagger-jsdoc';
import type { Options } from 'swagger-jsdoc';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Lomé Food Express API',
    version: '1.0.0',
    description: `
      API REST pour Lomé Food Express - Plateforme de commande de repas en ligne pour Lomé, Togo.
      
      **Fonctionnalités principales:**
      - 🔐 Authentification JWT (Client, Restaurant, Admin)
      - 🍽️ Gestion du menu avec upload d'images
      - 📦 Système de commandes en temps réel
      - 💳 Calcul automatique des frais de livraison par zone
      - ⭐ Programme de fidélité avec points
      - 🔔 Notifications Socket.io
      - 📄 Génération de reçus PDF
      - 👨‍💼 Dashboard admin avec statistiques
    `,
    contact: {
      name: 'Lomé Food Express',
      email: 'support@lomefoodexpress.tg',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Serveur de développement',
    },
    {
      url: 'https://api.lomefoodexpress.tg',
      description: 'Serveur de production',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Entrez le token JWT reçu lors de la connexion',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          name: { type: 'string', example: 'Jean Dupont' },
          email: { type: 'string', example: 'jean@example.com' },
          phone: { type: 'string', example: '+22890123456' },
          role: { type: 'string', enum: ['client', 'restaurant', 'admin'], example: 'client' },
          points: { type: 'number', example: 150 },
          banned: { type: 'boolean', example: false },
          addresses: {
            type: 'array',
            items: { $ref: '#/components/schemas/Address' },
          },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Address: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          label: { type: 'string', example: 'Maison' },
          gpsCoordinates: {
            type: 'object',
            properties: {
              latitude: { type: 'number', example: 6.1725 },
              longitude: { type: 'number', example: 1.2314 },
            },
          },
          landmark: { type: 'string', example: 'Près du marché' },
          zone: { type: 'string', example: '507f1f77bcf86cd799439011' },
        },
      },
      MenuItem: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string', example: 'Riz au gras' },
          description: { type: 'string', example: 'Riz cuisiné avec tomates et légumes' },
          price: { type: 'number', example: 2500 },
          category: { type: 'string', example: 'Plat principal' },
          image: { type: 'string', example: 'https://res.cloudinary.com/...' },
          available: { type: 'boolean', example: true },
          restaurant: { type: 'string', example: '507f1f77bcf86cd799439011' },
          preparationTime: { type: 'number', example: 20, description: 'En minutes' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Order: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          client: { $ref: '#/components/schemas/User' },
          restaurant: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                menuItem: { type: 'string' },
                quantity: { type: 'number', example: 2 },
                price: { type: 'number', example: 2500 },
              },
            },
          },
          deliveryAddress: { $ref: '#/components/schemas/Address' },
          deliveryFee: { type: 'number', example: 500 },
          totalPrice: { type: 'number', example: 5500 },
          status: {
            type: 'string',
            enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivering', 'delivered', 'cancelled'],
            example: 'pending',
          },
          paymentMethod: { type: 'string', enum: ['cash', 'mobile_money'], example: 'cash' },
          paymentStatus: { type: 'string', enum: ['pending', 'completed', 'failed'], example: 'pending' },
          pointsUsed: { type: 'number', example: 0 },
          pointsEarned: { type: 'number', example: 55 },
          notes: { type: 'string', example: 'Sans piment' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Zone: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string', example: 'Centre-ville' },
          deliveryFee: { type: 'number', example: 500 },
          estimatedTime: { type: 'number', example: 30, description: 'En minutes' },
          polygon: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                latitude: { type: 'number' },
                longitude: { type: 'number' },
              },
            },
          },
          active: { type: 'boolean', example: true },
        },
      },
      Error: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'error' },
          message: { type: 'string', example: 'Message d\'erreur' },
        },
      },
      Success: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          message: { type: 'string', example: 'Opération réussie' },
        },
      },
    },
    responses: {
      Unauthorized: {
        description: 'Non autorisé - Token manquant ou invalide',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              status: 'error',
              message: 'Veuillez vous connecter pour accéder à cette ressource',
            },
          },
        },
      },
      Forbidden: {
        description: 'Interdit - Permissions insuffisantes',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              status: 'error',
              message: 'Vous n\'avez pas la permission d\'accéder à cette ressource',
            },
          },
        },
      },
      NotFound: {
        description: 'Ressource non trouvée',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              status: 'error',
              message: 'Ressource non trouvée',
            },
          },
        },
      },
      BadRequest: {
        description: 'Requête invalide',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              status: 'error',
              message: 'Données invalides',
            },
          },
        },
      },
    },
  },
  tags: [
    {
      name: 'Auth',
      description: 'Gestion de l\'authentification et des utilisateurs',
    },
    {
      name: 'Menu',
      description: 'Gestion du menu et des plats',
    },
    {
      name: 'Orders',
      description: 'Gestion des commandes',
    },
    {
      name: 'Users',
      description: 'Gestion du profil utilisateur',
    },
    {
      name: 'Admin',
      description: 'Endpoints réservés aux administrateurs',
    },
    {
      name: 'Zones',
      description: 'Gestion des zones de livraison',
    },
  ],
};

const options: Options = {
  swaggerDefinition,
  apis: ['./src/routes/*.ts'], // Chemins vers les fichiers contenant les annotations
};

export const swaggerSpec = swaggerJsdoc(options);
