# Production Setup Guide

Connect your GitHub repository to automatically deploy to Cloud Run & Firebase Hosting.

## Step 1: Create GitHub Secrets

Go to: **GitHub > Settings > Secrets and variables > Actions**

Add these secrets:

### For Google Cloud
- **GCP_PROJECT_ID** = `ai-photos`
- **GCP_SA_KEY** = (Service Account JSON key)

### For Firebase
- **FIREBASE_PROJECT_ID** = Your Firebase project ID
- **FIREBASE_SERVICE_ACCOUNT** = Firebase service account key

---

## Step 2: Create GCP Service Account Key

```bash
# Create service account
gcloud iam service-accounts create github-deployer

# Grant permissions
gcloud projects add-iam-policy-binding ai-photos \
  --member=serviceAccount:github-deployer@ai-photos.iam.gserviceaccount.com \
  --role=roles/run.admin

gcloud projects add-iam-policy-binding ai-photos \
  --member=serviceAccount:github-deployer@ai-photos.iam.gserviceaccount.com \
  --role=roles/storage.admin

gcloud projects add-iam-policy-binding ai-photos \
  --member=serviceAccount:github-deployer@ai-photos.iam.gserviceaccount.com \
  --role=roles/cloudbuild.builds.editor

# Generate key file
gcloud iam service-accounts keys create key.json \
  --iam-account=github-deployer@ai-photos.iam.gserviceaccount.com

# Copy contents of key.json to GitHub Secret GCP_SA_KEY
```

---

## Step 3: Create Firebase Service Account Key

```bash
# Go to Firebase Console > Project Settings > Service Accounts
# Click "Generate New Private Key"
# Copy contents to GitHub Secret FIREBASE_SERVICE_ACCOUNT
```

---

## Step 4: Enable GitHub Actions

1. Go to **GitHub > Settings > Actions > General**
2. Enable "Allow all actions and reusable workflows"

---

## Step 5: Test the Pipeline

Push a commit to main:
```bash
git commit --allow-empty -m "Trigger production deployment"
git push origin main
```

Monitor deployment:
1. **GitHub Actions** tab - Watch the workflow
2. **Google Cloud Run** - See deployment progress
3. **Firebase Hosting** - Check frontend deployment

---

## Step 6: Configure Environment Variables in Cloud Run

After first deployment, set production environment:

```bash
gcloud run services update ai-photos \
  --region us-central1 \
  --set-env-vars="APP_ENV=production,APP_DEBUG=false" \
  --update-env-vars="DB_HOST=/cloudsql/ai-photos:us-central1:ai-photos-db"
```

---

## Deployment Process

```
You push to main
       ↓
GitHub Actions triggered
       ↓
Build Docker image
       ↓
Run tests
       ↓
Push to Container Registry
       ↓
Deploy to Cloud Run
       ↓
Deploy frontend to Firebase
       ↓
✅ Production live!
```

---

## Monitoring Production

### Cloud Run
```bash
# View logs
gcloud run logs read ai-photos --region us-central1

# Monitor metrics
gcloud monitoring read \
  --filter 'resource.type="cloud_run_revision"' \
  --format table
```

### Firebase Hosting
```bash
firebase hosting:channel:list
firebase hosting:channel:open live
```

---

## Rollback Production

If something goes wrong:

```bash
# Cloud Run - switch to previous revision
gcloud run services update-traffic ai-photos \
  --to-revisions PREVIOUS_REVISION=100 \
  --region us-central1

# Firebase - revert deployment
firebase hosting:rollback
```

---

## Production Checklist

- [ ] GCP Project created
- [ ] Service accounts configured
- [ ] GitHub secrets added
- [ ] Cloud Run image built
- [ ] Database migrations run
- [ ] Environment variables set
- [ ] CORS configured
- [ ] SSL certificates enabled
- [ ] Monitoring alerts set
- [ ] Backups configured

---

## Zero-Downtime Deployments

1. New version deployed to Cloud Run
2. Health checks verify new instance
3. Traffic gradually shifted (canary deployment)
4. Old version kept for 15 minutes
5. Rollback available if issues

---

## Production Performance Tips

1. **Enable Cloud CDN** on Cloud Run
2. **Cache static assets** on Firebase CDN
3. **Compress responses** with gzip
4. **Set min-instances to 1** for fast startup
5. **Use Cloud SQL Auth proxy** for database
6. **Enable VPC Service Controls** for security

---

## Next Steps

1. Create GitHub secrets
2. Create service accounts in GCP
3. Test first deployment
4. Monitor production
5. Set up alerts

Your production pipeline is now ready! 🚀
