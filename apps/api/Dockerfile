FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/
COPY apps/api/package*.json ./apps/api/

RUN npm install

COPY apps/api ./apps/api

RUN npx prisma generate
RUN npm run build --workspace=apps/api

EXPOSE 3001

CMD ["npm", "run", "start", "--workspace=apps/api"]
