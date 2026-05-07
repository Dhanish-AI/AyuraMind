FROM node:20-alpine
WORKDIR /app

# Install all dependencies (including dev tools like PostCSS) needed for the build
COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npm run build

# Switch to production mode for the actual runtime
ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
