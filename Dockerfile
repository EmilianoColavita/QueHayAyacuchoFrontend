# syntax=docker/dockerfile:1
#
# Imagen de producción del frontend de Que hay Ayacucho (Next.js, output "standalone").
#
#   docker build -t quehay-frontend \
#     --build-arg NEXT_PUBLIC_SITE_URL=https://quehayayacucho.com.ar \
#     --build-arg MEDIA_URL=https://api.quehayayacucho.com.ar/media \
#     --build-arg NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza... \
#     .
#   docker run -p 3000:3000 -e API_URL=https://api.quehayayacucho.com.ar/api/v1 quehay-frontend
#
# Etapas:
#   1. deps:    npm ci (con cache de BuildKit), solo depende del package-lock.
#   2. build:   next build → .next/standalone (server.js + node_modules mínimos) y .next/static.
#   3. runtime: Node Alpine, usuario no root, solo el standalone, public/ y .next/static.
#
# Variables (detalle en el README):
#   - Se leen en el BUILD (build-args): NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_GOOGLE_MAPS_API_KEY y MEDIA_URL.
#     Las NEXT_PUBLIC_* se incrustan en el JS y MEDIA_URL arma images.remotePatterns: si cambian,
#     hay que volver a construir la imagen.
#   - Se leen en RUNTIME (env del contenedor): API_URL y USE_MOCKS.
#   - API_URL y USE_MOCKS también se aceptan como build-args para prerenderizar con datos. Si el
#     backend no responde en el build, la imagen se arma igual (páginas sin datos) y el contenido
#     se completa en la primera revalidación (unos 5 minutos) con el backend de runtime.

ARG NODE_VERSION=22

############################
# 1. Dependencias
############################
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

############################
# 2. Build
############################
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ARG NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
ARG MEDIA_URL=http://localhost:8080/media
ARG API_URL=http://localhost:8080/api/v1
ARG USE_MOCKS=false

ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} \
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=${NEXT_PUBLIC_GOOGLE_MAPS_API_KEY} \
    MEDIA_URL=${MEDIA_URL} \
    API_URL=${API_URL} \
    USE_MOCKS=${USE_MOCKS}

RUN npm run build

############################
# 3. Runtime
############################
FROM node:${NODE_VERSION}-alpine AS runtime
WORKDIR /app

# Usuario sin privilegios, con uid/gid fijos (como en el backend).
RUN addgroup -S -g 10001 quehay \
    && adduser -S -u 10001 -G quehay -h /app -s /sbin/nologin quehay

# server.js + node_modules trazados; public/ y .next/static no van en el standalone y se copian aparte.
COPY --from=build --chown=quehay:quehay /app/.next/standalone ./
COPY --from=build --chown=quehay:quehay /app/.next/static ./.next/static
COPY --from=build --chown=quehay:quehay /app/public ./public

# API_URL y USE_MOCKS repiten el valor del build salvo que se pasen con -e al correr.
ARG API_URL=http://localhost:8080/api/v1
ARG USE_MOCKS=false
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    API_URL=${API_URL} \
    USE_MOCKS=${USE_MOCKS}

USER quehay
EXPOSE 3000

# robots.txt es estático y no depende del backend: responde apenas el server está arriba.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/robots.txt" || exit 1

# node como PID 1: recibe el SIGTERM de docker stop y cierra ordenadamente.
CMD ["node", "server.js"]
