FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY cms/package.json ./cms/package.json
RUN npm ci --workspace=cms

COPY cms ./cms
WORKDIR /app/cms

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
