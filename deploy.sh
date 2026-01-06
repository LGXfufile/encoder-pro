#!/bin/bash
set -e

echo "🚀 Starting deployment process..."

# 1. Lint
echo "🔍 Running Lint..."
npm run lint

# 2. Test
echo "🧪 Running Tests..."
# vitest runs in watch mode by default, we need run mode
npx vitest run

# 3. Build
echo "🏗️  Running Build..."
npm run build

echo "✅ All checks passed!"

# 4. Git Push
echo "📦 Pushing to GitHub..."

# Check if git is initialized
if [ ! -d ".git" ]; then
  git init
  git branch -M main
fi

# Check if remote exists
if ! git remote | grep -q origin; then
  echo "🔗 Adding remote origin..."
  # Note: User needs to ensure this repo exists or let git create it if using gh cli, 
  # but here we just add the remote.
  git remote add origin https://github.com/LGXfufile/encoder-pro.git
fi

git add .
# Commit only if there are changes
if ! git diff-index --quiet HEAD --; then
    git commit -m "deploy: automated deployment $(date '+%Y-%m-%d %H:%M:%S')"
else
    echo "No changes to commit"
fi

# Push
echo "🚀 Pushing to main..."
# We use || true to not fail the script if push fails due to auth, 
# but user requested "fail if lint/test fails", which is handled by set -e.
# Push failure is a deployment failure, so let it fail.
git push -u origin main

echo "🎉 Deployment sequence finished!"
