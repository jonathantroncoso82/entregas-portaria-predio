FROM node:18-alpine

WORKDIR /app/backend

COPY backend/package*.json ./

RUN npm install --production

COPY backend/src ./src
COPY backend/.env* ./

EXPOSE 3001

CMD ["npm", "start"]
