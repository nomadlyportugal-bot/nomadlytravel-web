#!/bin/bash

echo "🚀 Nomadly Environment Repair Tool"
echo "----------------------------------"

# 1. Cleaning Web Cache
echo "🧹 Cleaning Vite and Node caches..."
rm -rf node_modules/.vite
rm -rf dist
echo "✅ Web cache cleaned."

# 2. Cleaning Node Modules (if needed)
echo "📦 Do you want to reinstall all node_modules? (y/n)"
# Since I'm an agent, I'll just do it if instructed, but here I'll provide the commands for the user.
echo "To reinstall: rm -rf node_modules && npm install"

# 3. Fixing Capacitor / iOS
echo "📱 Fixing Capacitor and iOS..."
npx cap sync ios
echo "✅ Capacitor sync completed."

# 4. Final verification
echo "🔍 Searching for phantom imports..."
grep -r "NomadlyRoomScanner" src/pages/

echo "----------------------------------"
echo "✨ Repair script finished."
echo "Suggested next steps:"
echo "1. If errors persist, run: rm -rf node_modules && npm install"
echo "2. Open Xcode, Clean Build Folder (Shift+Cmd+K) and build again."
