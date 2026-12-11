# Production Deployment Guide
## Kisan First-Alert Backend

**Last Updated:** 2026-12-11  
**Status:** Ready for Production ✅

---

## 📋 Pre-Deployment Checklist

### Environment & Infrastructure
- [ ] Production server provisioned (Node.js 18+)
- [ ] SSL/TLS certificates installed
- [ ] Domain configured and DNS updated
- [ ] Environment variables prepared
- [ ] Database backups configured
- [ ] Monitoring/logging service set up

### Security
- [ ] API key rotation policy defined
- [ ] Rate limiting configured
- [ ] CORS properly set for production domain
- [ ] Security headers configured
- [ ] Firewall rules implemented
- [ ] DDoS protection enabled (if using CDN)

### Monitoring & Alerting
- [ ] Error tracking service set up (Sentry, LogRocket, etc.)
- [ ] Health check monitoring active
- [ ] Performance monitoring enabled
- [ ] Alert thresholds configured
- [ ] Log aggregation set up

### Testing
- [ ] All 4 API endpoints verified locally
- [ ] Load testing completed
- [ ] Security testing passed
- [ ] Performance baseline established

---

## 🚀 Deployment Steps

### Step 1: Prepare Environment

```bash
# 1. SSH into production server
ssh user@your-production-server.com

# 2. Clone or pull repository
git clone https://github.com/Shreenathmehta32/new-work-agri.git
cd new-work-agri

# 3. Install dependencies
npm install --production

# 4. Create production .env file
cat > .env.production << 'EOF'
# Production Environment
NODE_ENV=production
GOOGLE_GENERATIVE_AI_API_KEY=your_actual_gemini_api_key_here
DATA_GOV_IN_API_KEY=your_data_gov_key_here
OPENWEATHER_API_KEY=your_weather_api_key_here

# Optional: Monitoring
SENTRY_DSN=your_sentry_dsn_here
LOG_LEVEL=info
EOF

# 5. Set proper permissions
chmod 600 .env.production
```

### Step 2: Build for Production

```bash
# Build optimized production bundle
npm run build

# Verify build succeeded
ls -lh .next/
echo "Build complete: $(npm list next | head -1)"
```

### Step 3: Start Production Server

**Option A: Using npm start (simple)**
```bash
npm start
# Server will run on http://localhost:3000
```

**Option B: Using PM2 (recommended for auto-restart)**
```bash
# Install PM2 globally
npm install -g pm2

# Start with PM2
pm2 start npm --name "kisan-api" -- start

# Save PM2 configuration
pm2 save

# Enable startup on reboot
pm2 startup

# Monitor
pm2 monit
```

**Option C: Using systemd (enterprise)**
```bash
# Create systemd service file
sudo tee /etc/systemd/system/kisan-api.service > /dev/null << 'EOF'
[Unit]
Description=Kisan First-Alert API
After=network.target

[Service]
Type=simple
User=appuser
WorkingDirectory=/home/appuser/new-work-agri
Environment="NODE_ENV=production"
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Enable and start
sudo systemctl daemon-reload
sudo systemctl enable kisan-api
sudo systemctl start kisan-api

# Check status
sudo systemctl status kisan-api
```

### Step 4: Configure Reverse Proxy (Nginx)

```nginx
upstream kisan_api {
    server localhost:3000;
}

server {
    listen 443 ssl http2;
    server_name api.kisanfirst-alert.app;

    # SSL certificates
    ssl_certificate /etc/letsencrypt/live/api.kisanfirst-alert.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.kisanfirst-alert.app/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Compression
    gzip on;
    gzip_types text/plain application/json;

    # Proxy settings
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    # Timeouts
    proxy_connect_timeout 60s;
    proxy_send_timeout 60s;
    proxy_read_timeout 60s;

    location / {
        proxy_pass http://kisan_api;
    }

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    limit_req zone=api_limit burst=20 nodelay;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name api.kisanfirst-alert.app;
    return 301 https://$server_name$request_uri;
}
```

### Step 5: Verify Deployment

```bash
# Test health endpoint
curl -s https://api.kisanfirst-alert.app/api/v1/health

# Expected response:
# {"status":"healthy","geminiConfigured":true,"timestamp":"...","version":"1.0.0"}

# Test chat endpoint
curl -s -X POST https://api.kisanfirst-alert.app/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is the best fertilizer for rice?","language":"en"}'

# Expected: Real Gemini response with agricultural advice
```

---

## 🔍 Health Check & Monitoring

### Automated Health Checks

Set up periodic health checks:

```bash
# Using cron job
*/5 * * * * curl -s https://api.kisanfirst-alert.app/api/v1/health | grep -q '"status":"healthy"' || send_alert

# Using monitoring service (Uptime Robot, Pingdom, etc.)
# Check URL: https://api.kisanfirst-alert.app/api/v1/health
# Check interval: Every 5 minutes
# Alert on failure: Yes
```

### Key Metrics to Monitor

```
Performance:
- Response time: Target <15s for /chat, <100ms for /health
- CPU usage: Monitor for spikes
- Memory: Track growth over time
- Disk space: Alert if >80% used

Errors:
- 4xx error rate: Track validation failures
- 5xx error rate: Alert if >1%
- API error response rate: Monitor Gemini API failures

Traffic:
- Requests per minute
- Concurrent connections
- Rate limit violations
```

### Logging Configuration

**Application Logs:**
```
Location: /var/log/kisan-api/
Rotation: Daily, keep 30 days
Level: info (production)
Format: JSON for log aggregation
```

**Access Logs (Nginx):**
```
Format: Combined with response time
Rotation: Daily, keep 7 days
Destination: /var/log/nginx/api.access.log
```

---

## 🔐 Production Security

### Environment Variables Protection

```bash
# Never commit .env files
echo ".env.production" >> .gitignore
echo ".env.local" >> .gitignore

# Store secrets in:
# - AWS Secrets Manager
# - HashiCorp Vault
# - Azure Key Vault
# - Or secure password manager
```

### API Key Rotation

```bash
# Schedule quarterly API key rotation
# 1. Generate new key
# 2. Update in production environment
# 3. Verify new key works
# 4. Keep old key for 24 hours for rollback
# 5. Revoke old key
```

### Rate Limiting Configuration

```
# Configure at reverse proxy or in code:
- 10 requests/second per IP
- 1000 requests/hour per IP
- Burst allowance: 20 requests
- Whitelist: Health checks, monitoring services
```

---

## 🚨 Troubleshooting

### Server Won't Start

```bash
# Check logs
npm run build 2>&1 | tail -50

# Verify dependencies
npm ci --production

# Check Node version
node --version  # Should be 18+

# Check port availability
lsof -i :3000
```

### API Returning 500 Errors

```bash
# Check server logs
pm2 logs kisan-api

# Verify Gemini API key
echo $GOOGLE_GENERATIVE_AI_API_KEY

# Test Gemini API connectivity
curl -s https://generativelanguage.googleapis.com/v1beta/models?key=YOUR_KEY

# Check system resources
free -h
df -h
```

### High Response Times

```bash
# Profile with Node inspector
node --inspect=0.0.0.0:9229 node_modules/next/dist/bin/next start

# Check database/external API calls
# Monitor Gemini API rate limits
# Review API response times
```

### CORS Issues

```bash
# Verify nginx headers
curl -i https://api.kisanfirst-alert.app/api/v1/health | grep -i access-control

# Check Next.js CORS configuration
# Verify API route exports proper headers
```

---

## 📊 Post-Deployment Verification

### Day 1
- [ ] All endpoints responding normally
- [ ] No error spikes in logs
- [ ] Health checks passing
- [ ] SSL certificate valid
- [ ] Rate limiting working

### Week 1
- [ ] Monitor error rates (target: <0.1%)
- [ ] Check response time trends
- [ ] Review access logs for unusual patterns
- [ ] Verify backups are working
- [ ] Test rollback procedure

### Ongoing
- [ ] Weekly performance review
- [ ] Monthly security audit
- [ ] Quarterly API key rotation
- [ ] Regular backup verification
- [ ] Dependency updates (security patches)

---

## 🔄 Rollback Procedure

If issues occur:

```bash
# 1. Stop current version
pm2 stop kisan-api

# 2. Revert to previous commit
git revert HEAD
npm install
npm run build

# 3. Restart
pm2 start kisan-api

# 4. Verify health
curl https://api.kisanfirst-alert.app/api/v1/health

# 5. Monitor for 30 minutes
pm2 logs kisan-api --tail 50
```

---

## 📞 Support & Escalation

### Contact Information
- **On-call Support:** [Your contact info]
- **Escalation:** [Manager contact]
- **Status Page:** [Your status page URL]

### Common Issues

| Issue | Solution |
|-------|----------|
| High memory usage | Restart PM2 process, review for memory leaks |
| Slow Gemini API | Check Gemini API status, increase timeout |
| Rate limit errors | Check IP-based rate limiting, whitelist monitoring |
| SSL certificate expiry | Auto-renew with Let's Encrypt or update manually |

---

## 🎯 Success Criteria

Deployment is successful when:

✅ All health checks passing  
✅ Error rate < 0.1%  
✅ Response time < 15s average  
✅ No security alerts  
✅ Backups running successfully  
✅ Logs aggregating correctly  
✅ Monitoring alerts configured  
✅ Team trained on procedures  

---

**Deployment Ready:** This backend is production-ready and can be deployed immediately following these procedures.
