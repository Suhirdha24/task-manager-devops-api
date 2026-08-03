# ==========================================
# STAGE 1: Build Dependencies
# ==========================================
FROM node:22-alpine AS dependencies

# Set working directory inside the container
WORKDIR /usr/src/app

# Copy package definition files
COPY package*.json ./

# Install only production dependencies for minimal footprint
RUN npm ci --only=production && npm cache clean --force

# ==========================================
# STAGE 2: Production Runtime Image
# ==========================================
FROM node:22-alpine AS runner

# Set environment variables
ENV NODE_ENV=production \
    PORT=3000

# Set working directory inside the container
WORKDIR /usr/src/app

# Copy package definitions and compiled node_modules from dependencies stage
COPY package*.json ./
COPY --from=dependencies /usr/src/app/node_modules ./node_modules

# Copy application source code
COPY src ./src
COPY server.js ./

# Use non-root node user for enhanced security
USER node

# Expose port 3000
EXPOSE 3000

# Built-in container health check probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Application startup command
CMD ["node", "server.js"]
