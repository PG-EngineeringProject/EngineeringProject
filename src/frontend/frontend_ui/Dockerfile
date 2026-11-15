FROM node:24-alpine3.20 AS Builder
WORKDIR /app
COPY . .
EXPOSE 3000
RUN npm i
RUN npm run dev

