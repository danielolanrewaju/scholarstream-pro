# 🎓 ScholarStream Pro
### The Ultimate AI Academic Companion

ScholarStream Pro is a next-generation study platform designed for modern students. It leverages the power of **Google Gemini 3.0** and **Veo 3.1** to transform static research into interactive mastery.

![Status](https://img.shields.io/badge/Status-Stable-emerald?style=for-the-badge)
![Tech](https://img.shields.io/badge/Built%20With-React%20%2B%20Gemini%20API-blue?style=for-the-badge)

## 🚀 Vercel Deployment

Deploying to Vercel is the recommended way to host ScholarStream Pro.

### 1. Push to GitHub
Ensure your code is pushed to a GitHub repository. See [GITHUB_SETUP.md](./GITHUB_SETUP.md) for detailed instructions.

### 2. Connect to Vercel
1. Log in to [Vercel](https://vercel.com/).
2. Click **Add New** > **Project**.
3. Import your `scholarstream-pro` repository.

### 3. Configure Environment Variables
In the **Environment Variables** section of the Vercel project setup, add:
- `API_KEY`: Your Google Gemini API Key.

### 4. Authorize Your Vercel Domain in Firebase
Firebase will block authentication requests from your new Vercel domain unless you authorize it:
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project: **ScholarStream Pro**.
3. Go to **Authentication** > **Settings** > **Authorized Domains**.
4. Add your Vercel deployment URL (e.g., `scholarstream-pro.vercel.app`).

## ✨ Core Features

### 🔍 Explore (Real-time Research)
Perform academic queries with **Google Search Grounding**. Every answer is backed by validated web sources.

### 🧪 Academic Lab (PDF Analysis)
Upload research papers (PDFs) directly for automated summaries and key concept mapping.

### 🎨 Visual Concept Lab
Transform abstract theories into 2K/4K scientifically accurate diagrams or cinematic educational videos.

### 🎙️ Live Mentor (Voice Tutor)
Real-time, low-latency audio conversation with an AI tutor using the **Gemini Live API**.

---
*Developed with ❤️ for students worldwide.*