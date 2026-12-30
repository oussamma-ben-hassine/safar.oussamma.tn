# Stage 1: Build Frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Runtime
FROM node:22-alpine
WORKDIR /app/backend
RUN apk add --no-cache curl
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/ ./
COPY --from=frontend-builder /app/frontend/dist /app/frontend_dist

RUN mkdir -p /app/data
ENV PORT=8108
ENV DATABASE_PATH=/app/data/safar.db
ENV FRONTEND_DIST=/app/frontend_dist

EXPOSE 8108
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8108/api/health || exit 1

CMD ["node", "server.js"]
