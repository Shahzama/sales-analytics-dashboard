# syntax=docker/dockerfile:1

# --- Stage 1: build the static site with Node ---
FROM node:24-alpine AS build
WORKDIR /app

# Install dependencies first so this layer is reused until the lockfile changes.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite writes these URLs into the bundle, so they are set at build time.
ARG VITE_API_BASE_URL=https://dummyjson.com
ARG VITE_COUNTRIES_API_URL=https://countries.trevorblades.com/
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_COUNTRIES_API_URL=$VITE_COUNTRIES_API_URL
RUN npm run build

# --- Stage 2: serve the built files with nginx, as a non-root user ---
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
