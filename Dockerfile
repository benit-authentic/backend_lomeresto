# Étape 1: Image de base
FROM node:20-alpine AS base

# Installer les dépendances système nécessaires pour sharp et pdfkit
RUN apk add --no-cache python3 make g++ cairo-dev jpeg-dev pango-dev giflib-dev

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Étape 2: Installer les dépendances
FROM base AS dependencies
RUN npm ci

# Étape 3: Build l'application TypeScript
FROM dependencies AS build
COPY . .
RUN npm run build

# Étape 4: Image de production
FROM node:20-alpine AS production

# Installer les dépendances système pour l'exécution
RUN apk add --no-cache cairo jpeg pango giflib

WORKDIR /app

# Copier seulement les fichiers nécessaires
COPY package*.json ./
RUN npm ci --only=production

# Copier le code compilé depuis l'étape build
COPY --from=build /app/dist ./dist
COPY --from=build /app/uploads ./uploads

# Créer un utilisateur non-root pour la sécurité
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
USER nodejs

# Exposer le port (sera défini par PORT env variable)
EXPOSE 5000

# Commande de démarrage
CMD ["node", "dist/server.js"]
