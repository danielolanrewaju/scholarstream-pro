# 🚀 Hosting on InfinityFree

To successfully host **ScholarStream Pro** on InfinityFree, follow these precise steps:

## 1. Build Your Project
InfinityFree is a static host. It cannot run `npm` or `tsx` files directly. You must first compile your project:
- Run `npm run build` in your local terminal.
- This creates a `dist/` or `build/` folder containing processed `.js`, `.css`, and `.html` files.

## 2. Upload via FTP or File Manager
- Log in to your InfinityFree **Control Panel**.
- Open **Online File Manager** or use an FTP client (like FileZilla).
- Navigate to the `htdocs/` folder.
- Upload **all contents** of your local `dist/` or `build/` folder (including the `.htaccess` file) directly into `htdocs/`.

## 3. Authorize Your Domain in Firebase
Firebase will block authentication requests from your new InfinityFree domain unless you authorize it:
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project: **ScholarStream Pro**.
3. Go to **Authentication** > **Settings** > **Authorized Domains**.
4. Add your InfinityFree domain (e.g., `your-site.infinityfreeapp.com`).

## 4. API Key Injection
Ensure your build process (Vite/Webpack) is configured to inject your `API_KEY` into the production bundle, as InfinityFree does not support server-side environment variables for client-side code.

## 5. SSL (HTTPS)
InfinityFree provides free SSL certificates. Ensure you enable HTTPS in your Control Panel, as the **Gemini Live API** and **Microphone access** require a secure connection to function.

---
*Note: InfinityFree's free tier may occasionally show a "Transient Error" page to new users. This usually resolves within 24 hours of DNS propagation.*