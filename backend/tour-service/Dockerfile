FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY tsconfig.base.json ./
COPY shared ./shared
COPY backend ./backend
COPY frontend ./frontend

RUN npm ci --no-audit --no-fund
RUN npm run build -w @travelx/contracts
RUN npm run build -w @travelx/tour-service

FROM node:22-alpine AS runner
WORKDIR /app
COPY --from=builder /app ./
ENV NODE_ENV=production
EXPOSE 4002
CMD ["node", "backend/tour-service/dist/index.js"]

