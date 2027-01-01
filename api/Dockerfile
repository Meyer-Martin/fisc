# À construire depuis la racine du dépôt : docker build -f api/Dockerfile .
FROM node:22-alpine AS build
WORKDIR /src
COPY api/package*.json ./
RUN npm ci
COPY api/tsconfig.json ./
COPY api/app ./app
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
ENV NODE_ENV=production TERRAFORM_DIR=/srv/terraform TERRAFORM_STATE_DIR=/srv/data
COPY --from=hashicorp/terraform:1.9 /bin/terraform /usr/local/bin/terraform
WORKDIR /srv/api
COPY --from=build /src/node_modules ./node_modules
COPY --from=build /src/dist ./dist
COPY --chown=node:node terraform /srv/terraform
RUN mkdir /srv/data && chown node:node /srv/data
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
