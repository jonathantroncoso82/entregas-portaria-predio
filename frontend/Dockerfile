# ── Estágio 1: build da SPA ──────────────────────────────────────────────────
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY index.html ./
COPY vite.config.js ./
COPY src/ ./src/

RUN npm run build

# ── Estágio 2: servir com nginx ───────────────────────────────────────────────
FROM nginx:1.25-alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
