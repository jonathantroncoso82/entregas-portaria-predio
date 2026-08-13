FROM node:18-alpine AS build

WORKDIR /app/frontend

COPY frontend/package*.json ./

RUN npm install

COPY frontend/src ./src
COPY frontend/public ./public
COPY frontend/.env* ./

RUN npm run build

FROM node:18-alpine

WORKDIR /app/frontend

RUN npm install -g serve

COPY --from=build /app/frontend/build ./build

EXPOSE 3000

CMD ["serve", "-s", "build", "-l", "3000"]
