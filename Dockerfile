FROM node:18-alpine

# Certificats SSL nécessaires pour les requêtes HTTPS
RUN apk add --no-cache ca-certificates

WORKDIR /app

COPY server.js .
COPY public/ ./public/

EXPOSE 3000

CMD ["node", "server.js"]
