# --- Étape 1 : Builder ---
# Utilisation de Node 22 pour une meilleure compatibilité React 19
FROM node:22-alpine as builder

WORKDIR /app

# Optimisation du cache : on ne copie que les fichiers de dépendances d'abord
COPY package*.json ./
RUN npm ci  --legacy-peer-deps
# 'npm ci' est plus propre et rapide pour le CI/CD que 'npm install'

COPY . .

# Variables de build pour Vite (surchargeables en CI / docker build --build-arg)
ARG VITE_APP_BACKEND_ADDRESS=https://equidico.fr/api
ARG VITE_APP_BACKEND_BASE_URL=https://equidico.fr/api
ARG VITE_APP_BASENAME=nimda
ARG VITE_APP_PICTURE_BASE_URL=https://equidico.fr/static/image/
ENV VITE_APP_BACKEND_ADDRESS=$VITE_APP_BACKEND_ADDRESS
ENV VITE_APP_BACKEND_BASE_URL=$VITE_APP_BACKEND_BASE_URL
ENV VITE_APP_BASENAME=$VITE_APP_BASENAME
ENV VITE_APP_PICTURE_BASE_URL=$VITE_APP_PICTURE_BASE_URL

RUN npm run build-production

# --- Étape 2 : Production ---
# Nginx stable en version Alpine pour la légèreté
FROM nginx:1.27-alpine as prod

# Suppression du contenu par défaut de nginx
RUN rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Attention : Nginx écoute par défaut sur le port 80.
# Si ton nginx.conf est configuré sur 3000, garde 3000, sinon mets 80.
EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]