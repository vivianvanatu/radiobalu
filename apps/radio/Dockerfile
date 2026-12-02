# Build context is the verified candidate artifact, not the repository.
FROM node:22.22.3-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY --chown=node:node server ./server
COPY --chown=node:node browser ./browser
USER node
EXPOSE 8080
CMD ["node", "server/server.mjs"]
