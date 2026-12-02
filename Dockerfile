FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY tsconfig.json ./
COPY src ./src
COPY data ./data
COPY favicon.svg ./

# Build toolchain is only needed at image build time.
RUN npm install --no-save typescript@5.9.3 && npm run build && npm prune --omit=dev

ENV PORT=8080
ENV DATA_DIR=/app/data
EXPOSE 8080
CMD ["node", "dist/main.js"]
