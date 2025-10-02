# Yoraa Backend Dockerfile
# This Dockerfile creates a container with only the backend files (no admin panel)

FROM node:18-alpine

# Set working directory
WORKDIR /app

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001

# Copy package files first (for better Docker layer caching)
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy backend source code (excluding admin panel)
COPY index.js ./
COPY ecosystem.config.js ./
COPY firebase.json ./
COPY firestore.* ./
COPY serviceAccountKey.json ./
COPY bucket-policy.json ./
COPY src/ ./src/

# Create logs directory
RUN mkdir -p /var/log/pm2 && chown -R nodejs:nodejs /var/log/pm2

# Change ownership of the app directory
RUN chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose the port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

# Start the application
CMD ["npm", "start"]
