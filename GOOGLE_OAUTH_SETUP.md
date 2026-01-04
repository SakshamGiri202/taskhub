# Google OAuth Setup Instructions

## ✅ Implementation Complete

I've successfully added Google OAuth authentication to your TaskHub application! Both the login and register pages now have "Continue with Google" buttons.

## 🔧 What You Need to Do

To enable Google OAuth, you need to obtain credentials from Google Cloud Console:

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google+ API** for your project

### Step 2: Create OAuth 2.0 Credentials

1. Navigate to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. Choose **Web application** as the application type
4. Configure the following:
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback/google`
5. Click **Create**
6. Copy your **Client ID** and **Client Secret**

### Step 3: Update Environment Variables

Open your `.env` file and replace the placeholder values:

```env
GOOGLE_CLIENT_ID=your_actual_google_client_id_here
GOOGLE_CLIENT_SECRET=your_actual_google_client_secret_here
```

### Step 4: Restart Your Dev Server

After updating the `.env` file:

```bash
# Stop the current server (Ctrl+C)
bun run dev
```

## 🎉 Testing

Once configured, users can:

1. Click "Continue with Google" on `/login` or `/register`
2. Sign in with their Google account
3. Be automatically redirected to the app
4. If the email already exists, it will link to the existing account

## 📝 Production Deployment

For production, you'll need to:

1. Add your production domain to authorized origins
2. Add `https://yourdomain.com/api/auth/callback/google` to redirect URIs
3. Update `NEXTAUTH_URL` in your production environment variables

## 🔒 Security Notes

- Google OAuth uses NextAuth's built-in security features
- User sessions are managed via JWT
- Passwords are hashed with bcrypt for credential-based auth
- All routes except `/login` and `/register` are protected by middleware
