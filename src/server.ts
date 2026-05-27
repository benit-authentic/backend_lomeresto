import express, { Application } from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { connectDatabase } from './config/database.js';
import { configureCloudinary } from './config/cloudinary.js';
import { configureSocket } from './config/socket.js';
import { swaggerSpec } from './config/swagger.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

// Charger tous les modèles (enregistrement Mongoose)
import './models/index.js';

// Routes
import authRoutes from './routes/auth.routes.js';
import menuRoutes from './routes/menu.routes.js';
import orderRoutes from './routes/order.routes.js';
import userRoutes from './routes/user.routes.js';
import adminRoutes from './routes/admin.routes.js';
import zoneRoutes from './routes/zone.routes.js';
import deliveryRoutes from './routes/delivery.routes.js';
import restaurantRoutes from './routes/restaurant.routes.js';

// Charger les variables d'environnement
dotenv.config();

// Créer l'application Express
const app: Application = express();
const server = http.createServer(app);

// Configuration CORS
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200,
};

// Middlewares globaux
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Lomé Food Express API Docs',
}));

// Route de santé
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Serveur en ligne',
    timestamp: new Date().toISOString(),
  });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/zones', zoneRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/restaurant', restaurantRoutes);

// Middleware pour les routes non trouvées
app.use(notFound);

// Middleware de gestion des erreurs
app.use(errorHandler);

// Port
const PORT = process.env.PORT || 5000;

// Fonction de démarrage du serveur
const startServer = async (): Promise<void> => {
  try {
    // Connexion à MongoDB
    await connectDatabase();

    // Configuration Cloudinary
    configureCloudinary();

    // Configuration Socket.io
    configureSocket(server);

    // Démarrage du serveur
    server.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════╗
║                                            ║
║   🚀 LOMÉ FOOD EXPRESS - Backend API       ║
║                                            ║
║   📡 Serveur démarré sur le port ${PORT}     ║
║   🌍 Environnement: ${process.env.NODE_ENV || 'development'}          ║
║   � Documentation: http://localhost:${PORT}/api-docs ║
║   �📅 ${new Date().toLocaleString('fr-FR')}       ║
║                                            ║
╚════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Erreur lors du démarrage du serveur:', error);
    process.exit(1);
  }
};

// Gestion des rejets de promesses non gérées
process.on('unhandledRejection', (err: Error) => {
  console.error('❌ Rejet de promesse non géré:', err);
  server.close(() => {
    process.exit(1);
  });
});

// Gestion des exceptions non capturées
process.on('uncaughtException', (err: Error) => {
  console.error('❌ Exception non capturée:', err);
  process.exit(1);
});

// Démarrer le serveur
startServer();

export default app;
