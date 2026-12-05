# Firebase Setup Guide for AI Photos

This guide will help you set up Firebase for your AI Photos application to go live.

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a new project" or "Add project"
3. Enter your project name (e.g., "PhotosAI")
4. Choose your region
5. Click "Create project"

## Step 2: Register Your Web App

1. In Firebase Console, click the web icon (`</>`) to create a web app
2. Enter your app name (e.g., "PhotosAI Web")
3. Check "Also set up Firebase Hosting for this project"
4. Click "Register app"
5. Copy the Firebase configuration (you'll need this next)

## Step 3: Configure Environment Variables

1. Copy `.env.firebase` to `.env.local`:
   ```bash
   cp .env.firebase .env.local
   ```

2. Open `.env.local` and replace the placeholder values with your actual Firebase credentials:
   - `VITE_FIREBASE_API_KEY` - Your API Key
   - `VITE_FIREBASE_AUTH_DOMAIN` - Your Auth Domain
   - `VITE_FIREBASE_PROJECT_ID` - Your Project ID
   - `VITE_FIREBASE_STORAGE_BUCKET` - Your Storage Bucket
   - `VITE_FIREBASE_MESSAGING_SENDER_ID` - Your Messaging Sender ID
   - `VITE_FIREBASE_APP_ID` - Your App ID

## Step 4: Enable Firebase Services

In your Firebase Console, enable the following services:

### Authentication
1. Go to **Build > Authentication**
2. Click "Get started"
3. Enable your preferred sign-in methods (Email/Password, Google, etc.)

### Firestore Database (for data storage)
1. Go to **Build > Firestore Database**
2. Click "Create database"
3. Start in **Production mode** (you can restrict access with security rules later)
4. Choose a region close to your users

### Storage (for photo uploads)
1. Go to **Build > Storage**
2. Click "Get started"
3. Accept the default security rules for now

### Hosting
1. Go to **Build > Hosting**
2. Click "Get started"
3. Install Firebase CLI: `npm install -g firebase-tools`
4. Login: `firebase login`
5. Initialize Firebase: `firebase init hosting`

## Step 5: Update Security Rules

After testing, update your Firestore and Storage security rules for production:

### Firestore Rules
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    match /photos/{photoId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

### Storage Rules
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{uid}/{allPaths=**} {
      allow read, write: if request.auth.uid == uid;
    }
  }
}
```

## Step 6: Deploy to Firebase Hosting

1. Build your project:
   ```bash
   npm run build
   ```

2. Deploy to Firebase Hosting:
   ```bash
   firebase deploy --only hosting
   ```

3. Your site will be live at: `https://your-project-id.web.app`

## Step 7: Connect Backend (Optional)

To connect your Laravel backend with Firebase:

1. Install Firebase Admin SDK for PHP:
   ```bash
   composer require kreait/firebase-php
   ```

2. Download your Firebase Service Account key:
   - Firebase Console > Project Settings > Service Accounts
   - Click "Generate new private key"
   - Save it securely

3. Add to your `.env`:
   ```
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_DATABASE_URL=https://your_project_id.firebaseio.com
   ```

## Troubleshooting

- **Can't connect to Firebase?** Check that your credentials are correct in `.env.local`
- **Build fails?** Make sure all environment variables are set
- **Firebase says CORS error?** Check your hosting domain is added to Firebase Console settings
- **High costs?** Review your Firestore usage and implement cost-effective security rules

## Next Steps

1. Create user authentication pages
2. Build photo upload functionality
3. Set up real-time photo sync with Firestore
4. Configure backups and monitoring

## Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase React Guide](https://firebase.google.com/docs/web/setup)
- [Firebase Security Rules](https://firebase.google.com/docs/database/security)
