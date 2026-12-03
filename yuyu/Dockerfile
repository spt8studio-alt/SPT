FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/local-dist ./public
COPY --from=build /app/local-app/server.mjs ./server.mjs
ENV PORT=8838 YUYU_DATA_DIR=/data
EXPOSE 8838
VOLUME ["/data"]
CMD ["node", "server.mjs"]
