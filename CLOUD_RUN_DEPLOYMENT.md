# Firebase Hosting + Google Cloud Run Deployment Guide

Deploy your full-stack AI Photos app with Firebase Hosting (frontend) + Cloud Run (backend).

## Architecture

```
┌─────────────────────────────────────────────────────┐
│  Firebase Hosting (Frontend)                        │
│  - React/Inertia.js SPA                             │
│  - Global CDN                                        │
└──────────────┬──────────────────────────────────────┘
               │ API calls to backend
               ↓
┌─────────────────────────────────────────────────────┐
│  Google Cloud Run (Backend)                         │
│  - Laravel + PHP-FPM + Nginx                        │
│  - Serverless scaling                               │
│  - Container-based                                  │
└──────────────┬──────────────────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────────────────┐
│  Cloud SQL / Firestore Database                     │
│  - PostgreSQL or MySQL                              │
│  - Real-time sync with Firestore                    │
└─────────────────────────────────────────────────────┘
```

---

## Prerequisites

1. **Google Cloud Account** - https://cloud.google.com
2. **Firebase Project** - Already created
3. **Google Cloud SDK** - Install CLI tools
4. **Docker** - For containerization

---

## Step 1: Set Up Google Cloud Project

### 1.1 Create GCP Project

```bash
# Create project
gcloud projects create ai-photos --name="AI Photos"

# Set as active
gcloud config set project ai-photos

# Enable required APIs
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  containerregistry.googleapis.com \
  sqladmin.googleapis.com \
  firestore.googleapis.com
```

### 1.2 Configure Service Account

```bash
# Create service account
gcloud iam service-accounts create ai-photos-sa

# Grant permissions
gcloud projects add-iam-policy-binding ai-photos \
  --member=serviceAccount:ai-photos-sa@ai-photos.iam.gserviceaccount.com \
  --role=roles/run.admin

gcloud projects add-iam-policy-binding ai-photos \
  --member=serviceAccount:ai-photos-sa@ai-photos.iam.gserviceaccount.com \
  --role=roles/cloudbuild.builds.editor
```

---

## Step 2: Set Up Cloud Database

### Option A: Cloud SQL (PostgreSQL)

```bash
# Create Cloud SQL instance
gcloud sql instances create ai-photos-db \
  --database-version=POSTGRES_15 \
  --tier=db-g1-small \
  --region=us-central1

# Create database
gcloud sql databases create ai_photos \
  --instance=ai-photos-db

# Create user
gcloud sql users create laravel \
  --instance=ai-photos-db \
  --password
```

### Option B: Firestore

```bash
# Create Firestore database
gcloud firestore databases create \
  --location=us-central1 \
  --type=firestore-native
```

---

## Step 3: Prepare Environment Variables

Create `.env.production` for Cloud Run:

```env
# App
APP_NAME="AI Photos"
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:your_key_here
APP_URL=https://your-backend.run.app

# Database (if using Cloud SQL)
DB_CONNECTION=pgsql
DB_HOST=/cloudsql/ai-photos:us-central1:ai-photos-db
DB_PORT=5432
DB_DATABASE=ai_photos
DB_USERNAME=laravel
DB_PASSWORD=your_password

# Firebase
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project
VITE_FIREBASE_STORAGE_BUCKET=your_bucket

# Storage (use Cloud Storage)
FILESYSTEM_DISK=gcs
GOOGLE_CLOUD_PROJECT=ai-photos
GOOGLE_CLOUD_KEY_FILE=/app/config/gcs-key.json
```

---

## Step 4: Deploy Backend to Cloud Run

### 4.1 Build and Push Container

```bash
# Build Docker image
docker build -t gcr.io/ai-photos/ai-photos:latest .

# Push to Google Container Registry
docker push gcr.io/ai-photos/ai-photos:latest
```

### 4.2 Deploy to Cloud Run

```bash
gcloud run deploy ai-photos \
  --image gcr.io/ai-photos/ai-photos:latest \
  --platform managed \
  --region us-central1 \
  --memory 2Gi \
  --cpu 2 \
  --timeout 3600 \
  --max-instances 100 \
  --set-env-vars="APP_ENV=production" \
  --no-allow-unauthenticated \
  --service-account ai-photos-sa@ai-photos.iam.gserviceaccount.com
```

### 4.3 Connect to Cloud SQL (if using)

```bash
gcloud run services update ai-photos \
  --add-cloudsql-instances ai-photos:us-central1:ai-photos-db \
  --region us-central1
```

---

## Step 5: Deploy Frontend to Firebase Hosting

### 5.1 Build Frontend

```bash
npm run build
```

### 5.2 Deploy to Firebase

```bash
# Initialize Firebase (if not done)
firebase init hosting

# Deploy
firebase deploy --only hosting
```

---

## Step 6: Configure CORS and API Endpoints

### 6.1 Update Frontend API Endpoint

Create `.env.production` for frontend:

```env
VITE_API_URL=https://ai-photos-xxxxx.run.app
```

### 6.2 Set CORS in Laravel

```php
// config/cors.php
'allowed_origins' => ['https://your-firebase-domain.web.app'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
```

---

## Step 7: Run Database Migrations

```bash
# SSH into Cloud Run container or use Cloud Tasks
gcloud run services describe ai-photos --region us-central1

# Or run via gcloud CLI
gcloud run jobs create migrate-ai-photos \
  --image gcr.io/ai-photos/ai-photos:latest \
  --region us-central1 \
  --task-count 1 \
  --set-env-vars="APP_ENV=production"
```

---

## Step 8: Set Up CI/CD with Cloud Build

### 8.1 Connect GitHub

```bash
gcloud builds connect --repository-name=PhotosAI \
  --repository-owner=dubuene \
  --region=us-central1
```

### 8.2 Automatic Deployment

Every push to `main` will automatically:
1. Build the Docker image
2. Push to Container Registry
3. Deploy to Cloud Run
4. Run tests

---

## Monitoring & Logs

### View Cloud Run Logs

```bash
gcloud run logs read ai-photos --region us-central1
```

### Set Up Alerts

```bash
# Monitor CPU usage
gcloud monitoring policies create \
  --display-name="High CPU Usage" \
  --condition-display-name="CPU > 80%" \
  --condition-threshold-value=0.8
```

---

## Scaling Configuration

Cloud Run automatically scales based on requests:

```bash
gcloud run services update ai-photos \
  --region us-central1 \
  --min-instances 1 \
  --max-instances 100 \
  --cpu 2 \
  --memory 2Gi
```

---

## Cost Optimization

1. **Set min-instances to 0** (scales down when idle)
2. **Use Cloud SQL Proxy** for database connections
3. **Cache static files** on Firebase Hosting CDN
4. **Enable compression** in Nginx
5. **Monitor billing** in GCP Console

---

## Troubleshooting

### "Container failed to start"
```bash
# Check logs
gcloud run logs read ai-photos --limit 100
```

### "Database connection refused"
- Verify Cloud SQL Proxy is running
- Check firewall rules
- Verify service account has SQL permissions

### "403 permission denied"
```bash
# Update service account permissions
gcloud projects add-iam-policy-binding PROJECT_ID \
  --member=serviceAccount:ai-photos-sa@PROJECT_ID.iam.gserviceaccount.com \
  --role=roles/cloudsql.client
```

---

## Rollback Deployment

```bash
# List revisions
gcloud run revisions list --service=ai-photos --region us-central1

# Route traffic to previous version
gcloud run services update-traffic ai-photos \
  --to-revisions REVISION_NAME=100 \
  --region us-central1
```

---

## Domain Configuration

### Connect Custom Domain

```bash
gcloud run domain-mappings create \
  --service=ai-photos \
  --domain=api.aiphotos.com \
  --region=us-central1
```

---

## Summary

✅ Backend running on Cloud Run
✅ Frontend on Firebase Hosting
✅ Database on Cloud SQL or Firestore
✅ CI/CD with Cloud Build
✅ Automatic scaling
✅ HTTPS everywhere
✅ Global CDN
✅ Production-ready

**Your app is now running serverlessly! 🚀**
