FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY api/package.json ./api/package.json
RUN npm ci --omit=dev --workspace=api

COPY api ./api
COPY data ./data

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

CMD ["node", "api/server.js"]
