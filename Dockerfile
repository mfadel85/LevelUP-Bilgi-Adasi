FROM node:24-slim

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY shared ./shared
COPY server ./server
COPY web ./web

# Build frontend
RUN npm install --no-save vite @vitejs/plugin-react typescript @tailwindcss/vite @types/react @types/react-dom @types/canvas-confetti @types/node \
  && npm run build \
  && npm prune --omit=dev

ENV PORT=8080
ENV DATA_DIR=/app/data
VOLUME ["/app/data"]
EXPOSE 8080

CMD ["node", "server/src/index.ts"]
