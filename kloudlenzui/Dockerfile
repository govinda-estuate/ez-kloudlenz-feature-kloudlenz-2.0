FROM node:18-alpine
WORKDIR /app

# Copy package file
COPY package.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Expose port 3000 (Vite default)
EXPOSE 3000

# Start dev server
CMD ["npm", "start", "dev", "--", "--host", "0.0.0.0"]
