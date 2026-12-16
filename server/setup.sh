#!/bin/bash
set -e

echo "🚀 Starting setup for VPS Hetzner CCX33 (Ubuntu 24.04)"

# Node.js 20 LTS
echo "📦 Installing Node.js 20 LTS..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Python 3 + pip
echo "🐍 Installing Python 3 & pip..."
sudo apt-get install -y python3 python3-pip python3-venv

# COLMAP
echo "🗺️ Installing COLMAP..."
sudo apt-get install -y colmap

# Python packages
echo "📚 Installing Python packages (Open3D, trimesh, supabase, python-dotenv)..."
pip3 install open3d trimesh supabase python-dotenv --break-system-packages

# PM2
echo "⚙️ Installing PM2..."
sudo npm install -g pm2

# Nginx
echo "🌐 Installing Nginx..."
sudo apt-get install -y nginx

# Certbot
echo "🔒 Installing Certbot..."
sudo apt-get install -y certbot python3-certbot-nginx

# UFW
echo "🛡️ Configuring Firewall (UFW)..."
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw --force enable

# Copy files
echo "📁 Setting up /opt/nomadly-api..."
sudo mkdir -p /opt/nomadly-api
# Copy all contents from the current directory (assuming setup.sh is run from the server folder)
sudo cp -r ./* /opt/nomadly-api/
cd /opt/nomadly-api/api
npm install

# PM2 ecosystem
echo "🚀 Starting PM2 apps..."
cd /opt/nomadly-api
pm2 start ecosystem.config.js
pm2 save
pm2 startup | tail -n 1 | bash

# Nginx config
echo "🔧 Configuring Nginx..."
sudo cp nginx/sites.conf /etc/nginx/sites-available/nomadly
sudo ln -sf /etc/nginx/sites-available/nomadly /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo systemctl restart nginx

echo "✅ Setup complete! Make sure to set up DNS and run certbot for SSL."
