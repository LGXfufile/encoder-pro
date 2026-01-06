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
if git push -u origin main; then
    echo "🎉 Deployment sequence finished!"
    echo "Next steps:"
    echo "1. Go to https://vercel.com/401040990-qqcoms-projects"
    echo "2. Click 'Add New Project' -> 'Import' from GitHub"
    echo "3. Select 'encoder-pro'"
else
    echo "❌ Push failed. Likely due to authentication or missing repository."
    echo "Action Required:"
    echo "1. Create repo 'encoder-pro' at https://github.com/new"
    echo "2. Run 'gh auth login' OR ensure you have SSH keys/tokens set up."
    echo "3. Run ./deploy.sh again."
    exit 1
fi
