FROM node:22-alpine AS builder
WORKDIR /site
COPY src/ src/
COPY dist/assets/ dist/assets/
COPY check.mjs ./
COPY review/check.test.mjs review/check.test.mjs
ENV PUBLIC_SITE_URL=https://arkapro.stride.kg PREVIEW_MODE=true
RUN node src/build.mjs && node check.mjs && node --test review/check.test.mjs

FROM nginx:stable-alpine
COPY deploy/nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /site/dist/ /usr/share/nginx/html/
USER 101:101
EXPOSE 3000
ENTRYPOINT ["nginx", "-g", "daemon off;"]
