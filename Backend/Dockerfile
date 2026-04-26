FROM node:18-alpine

WORKDIR /app
ENV NODE_TLS_REJECT_UNAUTHORIZED=0

COPY package.json package-lock.json ./
RUN npm config set strict-ssl false && npm install

COPY . .
RUN npx tsc

EXPOSE 4000

CMD ["node", "src/app.js"]
