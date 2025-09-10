# Use a production-ready Node.js image for the build stage
FROM node:18-alpine as builder

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json to leverage Docker cache
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Build the React application
RUN npm run build

# Use a lightweight Nginx image to serve the static files
FROM nginx:1.24-alpine as server

# Copy the built React app from the builder stage
COPY --from=builder /app/build /usr/share/nginx/html

# Expose port 80 to the host
EXPOSE 80

# The default command for the Nginx container will serve the app
CMD ["nginx", "-g", "daemon off;"]