FROM nginx:stable-alpine
COPY deploy/nginx.conf /etc/nginx/nginx.conf

USER 101:101
EXPOSE 3000
ENTRYPOINT ["nginx", "-g", "daemon off;"]
