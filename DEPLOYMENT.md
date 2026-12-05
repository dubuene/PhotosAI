# AI Photos Deployment Guide

Your application is a full-stack Laravel + React app with Inertia.js. Here are your deployment options:

## Option 1: Firebase Hosting + Backend on Separate Server (RECOMMENDED)

This separates the frontend (SPA) from the backend API.

### Step 1: Set up Firebase Credentials
```bash
# Login to Firebase
firebase login

# Initialize Firebase for your project
firebase init hosting
```

### Step 2: Deploy Frontend Only
```bash
npm run build
firebase deploy --only hosting
```

Your frontend will be live at: `https://your-project-id.web.app`

### Step 3: Deploy Laravel Backend

**Option A: Heroku**
```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create your-app-name

# Deploy
git push heroku main
```

**Option B: Railway**
1. Push to GitHub (already done!)
2. Go to railway.app
3. Connect GitHub repo
4. Deploy automatically

**Option C: Render**
1. Go to render.com
2. Connect GitHub
3. Create Web Service from repository
4. Configure with environment variables

---

## Option 2: Traditional Web Hosting (cPanel/Shared Hosting)

If you have shared hosting with cPanel:

```bash
# 1. Build frontend
npm run build

# 2. Upload to your host:
# - Upload all files via FTP/SFTP
# - Upload 'public/build' folder to 'public_html/build'
# - Upload Laravel app files

# 3. Install dependencies on server
ssh user@yourhost.com
composer install --no-dev
npm run build

# 4. Configure .env
cp .env.example .env
php artisan key:generate

# 5. Set permissions
chmod -R 755 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

# 6. Migrate database
php artisan migrate --force
```

---

## Option 3: Docker + Cloud (Recommended for Production)

### Create Dockerfile
```dockerfile
FROM node:20 as frontend
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM php:8.2-fpm
WORKDIR /app
COPY --from=frontend /app/public /app/public
COPY . .
RUN composer install --no-dev --optimize-autoloader
RUN chown -R www-data:www-data storage bootstrap/cache
EXPOSE 8000
CMD ["php", "artisan", "serve", "--host=0.0.0.0"]
```

### Deploy to Google Cloud Run
```bash
gcloud run deploy ai-photos \
  --source . \
  --platform managed \
  --region us-central1 \
  --memory 1Gi \
  --allow-unauthenticated
```

---

## Environment Variables for Production

Create a `.env.production` file with:

```env
APP_NAME="AI Photos"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

DB_CONNECTION=mysql
DB_HOST=your-db-host
DB_PORT=3306
DB_DATABASE=ai_photos
DB_USERNAME=your_user
DB_PASSWORD=your_password

# Firebase
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

---

## DNS Configuration

After deployment, update your domain's DNS records:

```
A Record: your-domain.com -> your_server_ip
CNAME: www.your-domain.com -> your-domain.com
```

---

## Post-Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations run (`php artisan migrate`)
- [ ] Storage permissions set correctly
- [ ] SSL certificate installed (auto with Firebase/Render)
- [ ] CORS configured if frontend/backend separate
- [ ] Rate limiting enabled
- [ ] Backups scheduled
- [ ] Monitoring set up
- [ ] Email service configured
- [ ] Payment processing (if needed)

---

## Monitoring & Logs

**Firebase Hosting:**
```bash
firebase functions:log
firebase hosting:channel:list
```

**Heroku:**
```bash
heroku logs --tail
heroku logs --app your-app-name
```

**Railway:**
- View logs in Railway dashboard

---

## Zero-Downtime Deployment

```bash
# Build new version locally
npm run build

# Deploy
firebase deploy --only hosting

# If using migrations
php artisan migrate --force
```

---

## Rollback Plan

```bash
# Firebase
firebase hosting:channel:list
firebase hosting:channel:open <channel-id>
firebase hosting:clone <source-channel> <dest-channel>

# Heroku
heroku releases
heroku rollback v2
```

## Need Help?

- Firebase Docs: https://firebase.google.com/docs/hosting
- Laravel Docs: https://laravel.com/docs
- Heroku Docs: https://devcenter.heroku.com
- Railway Docs: https://docs.railway.app
