# syntax=docker/dockerfile:1

FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

ARG VITE_BASE=/
ARG VITE_SITE_URL=http://localhost:8080/
ARG VITE_APP_EMAILJS_SERVICE_ID=
ARG VITE_APP_EMAILJS_TEMPLATE_ID=
ARG VITE_APP_EMAILJS_PUBLIC_KEY=

ENV VITE_BASE=$VITE_BASE \
    VITE_SITE_URL=$VITE_SITE_URL \
    VITE_APP_EMAILJS_SERVICE_ID=$VITE_APP_EMAILJS_SERVICE_ID \
    VITE_APP_EMAILJS_TEMPLATE_ID=$VITE_APP_EMAILJS_TEMPLATE_ID \
    VITE_APP_EMAILJS_PUBLIC_KEY=$VITE_APP_EMAILJS_PUBLIC_KEY

RUN npm run build && chmod -R a+rX dist

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
