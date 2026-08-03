#!/bin/bash
# ==============================================================================
# AWS EC2 Deployment & Rollout Script
# Pulls latest image from Docker Hub, updates container, and verifies health.
# ==============================================================================

set -e

# Configuration
DOCKER_IMAGE="your-dockerhub-username/task-manager-api:latest"
CONTAINER_NAME="task_backend_api"
PORT="3000"
MONGODB_URI="${MONGODB_URI:-mongodb+srv://admin:secretpassword@cluster0.mongodb.net/taskmanager?retryWrites=true&w=majority}"

echo "🚀 Deploying Task Manager API to AWS EC2..."

# 1. Pull Latest Docker Image
echo "📥 1. Pulling latest image from Docker Hub: ${DOCKER_IMAGE}..."
docker pull ${DOCKER_IMAGE}

# 2. Stop Existing Container
if [ $(docker ps -q -f name=${CONTAINER_NAME}) ]; then
    echo "🛑 2. Stopping running container '${CONTAINER_NAME}'..."
    docker stop ${CONTAINER_NAME}
fi

# 3. Remove Old Container
if [ $(docker ps -aq -f name=${CONTAINER_NAME}) ]; then
    echo "🗑️ 3. Removing old container instance..."
    docker rm -f ${CONTAINER_NAME}
fi

# 4. Run New Container Instance
echo "▶️ 4. Starting new container '${CONTAINER_NAME}' on port ${PORT}..."
docker run -d \
    --name ${CONTAINER_NAME} \
    -p ${PORT}:3000 \
    -e NODE_ENV=production \
    -e MONGODB_URI="${MONGODB_URI}" \
    -e PORT=3000 \
    --restart unless-stopped \
    ${DOCKER_IMAGE}

# 5. Verify Health Endpoint
echo "⏳ 5. Waiting for service initialization..."
sleep 5

echo "🩺 6. Verifying API health endpoint..."
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:${PORT}/health)

if [ "$HTTP_STATUS" -eq 200 ]; then
    echo "🎉 SUCCESS: Deployment verified! Container is running and returning HTTP 200 OK."
    docker ps -f name=${CONTAINER_NAME}
else
    echo "❌ ERROR: Health check failed with status code ${HTTP_STATUS}."
    echo "📜 Fetching container logs:"
    docker logs ${CONTAINER_NAME}
    exit 1
fi
