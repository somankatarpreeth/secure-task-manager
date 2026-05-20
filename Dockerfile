# ====================================================
# Multi-Stage Production Containerization for SyncTask
# ====================================================

# Step 1: Base Alpine Environment
FROM node:22-alpine AS base

# Set working directory inside container
WORKDIR /usr/src/app

# Copy dependency files
COPY package*.json ./

# Step 2: Dependencies Builder
FROM base AS dependencies
# Install production-only dependencies
RUN npm ci --only=production

# Step 3: Production Runner
FROM base AS runner

# Configure production environment variables
ENV NODE_ENV=production
ENV PORT=5000

# Copy node_modules from dependency stage
COPY --from=dependencies /usr/src/app/node_modules ./node_modules

# Copy application source code and public assets
COPY src ./src
COPY public ./public

# Create database folder and give permissions to node user (security standard)
RUN mkdir -p data && chown -R node:node data

# Switch to standard non-root node user (preventing security escalation vectors)
USER node

# Expose server operational port
EXPOSE 5000

# Fire launch sequence
CMD ["node", "src/server.js"]
