# 🐙 Hosting on GitHub

To host **ScholarStream Pro** on GitHub and enable collaboration, follow these steps:

## 1. Create a New Repository
1. Go to [GitHub](https://github.com/new).
2. Name your repository (e.g., `scholarstream-pro`).
3. Keep it **Public** or **Private** as per your preference.
4. Do **not** initialize with a README, license, or gitignore (we already have them).

## 2. Push Your Code
Open your terminal in the project root and run:

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit changes
git commit -m "Initial commit: ScholarStream Pro"

# Branch to main
git branch -M main

# Add your remote (replace with your actual URL)
git remote add origin https://github.com/YOUR_USERNAME/scholarstream-pro.git

# Push to GitHub
git push -u origin main
```

## 3. Configure Environment Variables
Since we use API keys, you must **never** commit your `.env` file.
1. Copy `.env.example` to `.env`.
2. Fill in your `VITE_GEMINI_API_KEY` and Firebase credentials.
3. Ensure `.env` is listed in your `.gitignore`.

## 4. Deploying to GitHub Pages (Optional)
If you want to host the live demo on GitHub Pages:
1. Install the gh-pages package: `npm install gh-pages --save-dev`
2. Add these scripts to `package.json`:
   ```json
   "predeploy": "npm run build",
   "deploy": "gh-pages -d dist"
   ```
3. Run `npm run deploy`.
4. In GitHub Settings > Pages, set the source to the `gh-pages` branch.

---
**Important:** Remember to authorize your GitHub Pages domain in the [Firebase Console](https://console.firebase.google.com/) under **Authentication > Settings > Authorized Domains**.
