#!/bin/bash
# ==============================================================================
# AWS EC2 One-Time Initialization Script
# Installs Docker, Docker Compose, git, and configures user permissions.
# Tested on Ubuntu 22.04 LTS / 24.04 LTS.
# ==============================================================================

set -e

echo "🚀 Starting AWS EC2 Instance Provisioning..."

# 1. Update Package Index & Install Prerequisites
echo "📦 Updating system packages..."
sudo apt-get update -y
sudo apt-get upgrade -y
sudo apt-get install -y \
    ca-certificates \
    curl \
    gnupg \
    lsb-release \
    git \
    ufw

# 2. Add Docker Official GPG Key & Repository
echo "🔑 Adding Docker official GPG key..."
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 3. Install Docker Engine & Docker Compose Plugin
echo "🐳 Installing Docker Engine & Docker Compose..."
sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# 4. Configure Non-Root Docker Permissions
echo "👤 Adding '$USER' user to docker group..."
sudo usermod -aG docker $USER

# 5. Enable & Start Docker Service
echo "⚙️ Enabling Docker daemon on system startup..."
sudo systemctl enable docker
sudo systemctl start docker

# 6. Configure UFW Firewall (Allow Ports 22, 80, 443, 3000)
echo "🛡️ Configuring UFW firewall rules..."
sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'
sudo ufw allow 3000/tcp comment 'Node.js API'
sudo ufw allow 9090/tcp comment 'Prometheus'
sudo ufw allow 3001/tcp comment 'Grafana'
echo "y" | sudo ufw enable || true

echo "✅ AWS EC2 Provisioning Complete!"
echo "⚠️  NOTE: Run 'newgrp docker' or log out and back in to apply group permissions."
