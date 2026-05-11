FROM node:20-alpine AS build

WORKDIR /app

# Vite reads VITE_* env vars at build time. Cloudflare Pages does not use
# these (Pages injects its own env); they exist so docker compose and other
# self-hosted setups produce a correct prod image.
ARG VITE_PORTAL_API_BASE_URL=""
ARG VITE_APP_VERSION=""
ENV VITE_PORTAL_API_BASE_URL=${VITE_PORTAL_API_BASE_URL} \
    VITE_APP_VERSION=${VITE_APP_VERSION}

COPY package.json package-lock.json* ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
