# DEPLOY! game server (no npm dependencies): serves the game and relays online matches.
FROM node:22-alpine
WORKDIR /app
COPY package.json index.html ./
COPY img ./img
COPY sounds ./sounds
COPY server ./server
ENV PORT=8080
EXPOSE 8080
CMD ["node", "server/server.js"]
