FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /work
COPY --from=build /app /app
ENTRYPOINT ["node", "/app/dist/index.js"]
CMD ["--help"]
