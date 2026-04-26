FROM node:18-alpine AS builder

WORKDIR /app
ENV NODE_TLS_REJECT_UNAUTHORIZED=0

COPY package.json package-lock.json ./
RUN npm config set strict-ssl false && npm install
RUN npm install vite@5.4.21 @vitejs/plugin-react@4.3.4 --save-dev

COPY . .
RUN npx vite build

FROM node:18-alpine

WORKDIR /app
ENV NODE_TLS_REJECT_UNAUTHORIZED=0
RUN npm config set strict-ssl false && npm install -g serve
COPY --from=builder /app/dist ./dist

EXPOSE 5173

CMD ["serve", "-s", "dist", "-l", "5173"]
