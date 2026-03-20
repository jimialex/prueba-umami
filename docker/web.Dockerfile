FROM node:22-alpine AS development

WORKDIR /app

COPY frontend ./

RUN chmod +x /app/scripts/start-web /app/scripts/web-task
CMD ["/app/scripts/start-web"]
