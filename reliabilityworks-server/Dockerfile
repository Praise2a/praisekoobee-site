# Build with repository root as context. Keep classroom database outside the image.
FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node praisekoobee-github-pages/reliabilityworks ./praisekoobee-github-pages/reliabilityworks
COPY --chown=node:node praisekoobee-github-pages/site-design.css praisekoobee-github-pages/sharp.css ./praisekoobee-github-pages/
COPY --chown=node:node praisekoobee-github-pages/fonts ./praisekoobee-github-pages/fonts
COPY --chown=node:node reliabilityworks-server/server.mjs reliabilityworks-server/backup.mjs reliabilityworks-server/private-path.mjs ./reliabilityworks-server/
RUN mkdir /data && chown node:node /data && chmod 700 /data
USER node
ENV PORT=8787 RW_BIND=0.0.0.0 RW_DATA_DIR=/data
EXPOSE 8787
VOLUME ["/data"]
CMD ["node","reliabilityworks-server/server.mjs"]
