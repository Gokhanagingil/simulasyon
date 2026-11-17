# Yalnız Claude SDK'sı ayrı bir aşamada kurulur; uygulamanın geri kalanı Node yerleşik modülleriyle çalışır.
FROM node:24-alpine AS sdk
WORKDIR /deps
# İsteğe bağlı npm_ca derleme sırrı: TLS'i araya giren kurumsal vekil arkasında derlerken kök sertifika verilir.
# Verilmezse (ör. Hetzner) etkisi yoktur; sertifika imaja kopyalanmaz.
RUN --mount=type=secret,id=npm_ca,required=false sh -c '[ -f /run/secrets/npm_ca ] && export NODE_EXTRA_CA_CERTS=/run/secrets/npm_ca; npm init -y >/dev/null && npm install --omit=dev --no-audit --no-fund @anthropic-ai/sdk@1.3.0'

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 DATABASE_PATH=/app/data/mavi-vadi.sqlite
COPY --chown=node:node package.json ./
COPY --from=sdk --chown=node:node /deps/node_modules ./node_modules
COPY --chown=node:node server ./server
COPY --chown=node:node content ./content
COPY --chown=node:node public ./public
RUN mkdir -p /app/data && chown node:node /app/data
USER node
EXPOSE 3000
VOLUME ["/app/data"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server/index.js"]
