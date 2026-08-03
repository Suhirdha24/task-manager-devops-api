#!/bin/bash
# ==============================================================================
# AWS EC2 One-Time Initialization Script
# Supports both Amazon Linux 2023 (dnf/yum) and Ubuntu (apt-get).
# Installs Docker, Docker Compose, git, and configures user permissions.
# ==============================================================================

set -e

echo "🚀 Starting AWS EC2 Instance Provisioning..."

# Detect Package Manager (Amazon Linux vs Ubuntu)
if command -v dnf &> /dev/null; then
    echo "📦 Detected Amazon Linux (dnf). Installing Docker..."
    sudo dnf update -y
    sudo dnf install -y docker git
    sudo systemctl enable docker
    sudo systemctl start docker
    sudo usermod -aG docker $USER
    
    # Install Docker Compose Plugin
    sudo mkdir -p /usr/local/lib/docker/cli-plugins
    sudo curl -SL "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64" -o /usr/local/lib/docker/cli-plugins/docker-compose
    sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

elif command -v apt-get &> /dev/null; then
    echo "📦 Detected Ubuntu (apt-get). Installing Docker..."
    sudo apt-get update -y
    sudo apt-get install -y ca-certificates curl gnupg lsb-release git ufw
    sudo mkdir -p /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt-get update -y
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    sudo usermod -aG docker $USER
    sudo systemctl enable docker
    sudo systemctl start docker

else
    echo "❌ Unsupported OS package manager."
    exit 1
fi

echo "✅ AWS EC2 Provisioning Complete!"
echo "🐳 Docker Version: $(docker --version || true)"
echo "⚠️  NOTE: Run 'newgrp docker' or log out and back in to apply group permissions."
