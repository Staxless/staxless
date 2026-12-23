FROM node:lts-alpine AS builder
USER node
WORKDIR /home/node

COPY --chown=node:node ["package*.json", "tsconfig.json", "./"]

RUN ["npm", "ci"]

COPY --chown=node:node ["src", "./src"]

RUN ["npm", "run", "build"]

RUN ["npm", "prune", "--production"]

RUN ["rm", "-rf", "src", "tsconfig.json"]

FROM node:lts-alpine AS dev
USER node
WORKDIR /home/node

COPY --chown=node:node ["package*.json", "tsconfig.json", "./"]
RUN ["npm", "ci"]
COPY --chown=node:node ["src", "./src"]

CMD ["npm", "run", "dev"]

FROM node:lts-alpine AS prod
USER node
WORKDIR /home/node
ENV HOST=0.0.0.0

COPY --chown=node:node --from=builder ["/home/node/package*.json", "./"]
COPY --chown=node:node --from=builder ["/home/node/node_modules", "./node_modules"]
COPY --chown=node:node --from=builder ["/home/node/dist", "./dist"]

CMD ["node", "dist/server.js"]