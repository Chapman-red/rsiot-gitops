FROM node:22-alpine AS base
WORKDIR /srv
COPY package.json server.js lib.js ./
ENV NODE_ENV=production PORT=8112
USER 65532:65532
EXPOSE 8112
CMD ["node", "server.js"]
