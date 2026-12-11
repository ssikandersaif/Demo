# Production Deployment Checklist
## Kisan First-Alert Backend

**Deployment Date:** [TO BE FILLED]  
**Deployed By:** [TO BE FILLED]  
**Production URL:** [TO BE FILLED]

---

## ✅ Pre-Deployment Requirements

### Code Quality
- [x] All TypeScript errors resolved (0 errors)
- [x] Build passes locally (8 seconds)
- [x] All 4 API endpoints implemented
- [x] All client pages wired to APIs
- [x] Error handling implemented
- [x] Request validation (Zod) in place
- [x] Security headers configured

### Testing
- [x] Health endpoint verified
- [x] Chat endpoint verified (English + Hindi)
- [x] Transcribe endpoint deployed and ready
- [x] Triage endpoint deployed and ready
- [x] Error handling tested
- [x] Network retry logic implemented

### Security
- [x] API keys stored server-side only
- [x] Error messages sanitized
- [x] No hardcoded secrets in code
- [x] CORS configured
- [x] Input validation implemented
- [x] Rate limiting ready for nginx
- [x] SSL/TLS certificates obtained

### Documentation
- [x] API documentation created
- [x] Deployment guide completed
- [x] Environment variables documented
- [x] Architecture documented
- [x] README with setup instructions

---

## 📋 Deployment Steps (In Order)

### 1. Infrastructure Preparation
- [ ] Production server provisioned (Node.js 18+, 2GB+ RAM)
- [ ] SSL certificate installed (Let's Encrypt or commercial)
- [ ] Nginx/Apache reverse proxy configured
- [ ] Firewall rules configured
- [ ] Domain DNS updated
- [ ] Database/backups configured (if applicable)

**Verification:**
```bash
node --version          # Should be 18+
npm --version           # Should be 9+
curl https://your-domain.com  # Should respond
```

### 2. Environment Setup
- [ ] Clone repository
- [ ] Create `.env.production` with all required variables
- [ ] Set proper file permissions (chmod 600 .env.production)
- [ ] Add to .gitignore (never commit secrets)
- [ ] Configure logging destination

**Required Environment Variables:**
```
NODE_ENV=production
GOOGLE_GENERATIVE_AI_API_KEY=[YOUR_GEMINI_API_KEY]
DATA_GOV_IN_API_KEY=[YOUR_DATA_GOV_KEY]
OPENWEATHER_API_KEY=[YOUR_WEATHER_API_KEY]
```

### 3. Application Build
- [ ] Run `npm install --production`
- [ ] Run `npm run build`
- [ ] Verify `.next/` directory created
- [ ] Check build size is reasonable (<500MB)
- [ ] No build errors or warnings

**Commands:**
```bash
npm install --production
npm run build
ls -lh .next/
```

### 4. Process Manager Setup
- [ ] Choose process manager (PM2, systemd, Docker)
- [ ] Configure auto-restart on failure
- [ ] Set up monitoring/alerting
- [ ] Configure log rotation
- [ ] Test restart procedure

**Example (PM2):**
```bash
npm install -g pm2
pm2 start npm --name "kisan-api" -- start
pm2 save
pm2 startup
```

### 5. Reverse Proxy Configuration
- [ ] Configure Nginx/Apache upstream
- [ ] Enable gzip compression
- [ ] Configure security headers
- [ ] Set up SSL certificates
- [ ] Configure rate limiting
- [ ] Test HTTPS access

**Test:**
```bash
curl -I https://your-domain.com/api/v1/health
# Should return 200 OK with security headers
```

### 6. Monitoring & Logging
- [ ] Set up error tracking (Sentry)
- [ ] Configure health check monitoring
- [ ] Set up log aggregation
- [ ] Configure alerting rules
- [ ] Test alert notifications
- [ ] Document runbook for on-call

### 7. Verification & Testing
- [ ] Health endpoint responds: `GET /api/v1/health`
- [ ] Chat endpoint works: `POST /api/v1/chat`
- [ ] Error handling works (send invalid request)
- [ ] Rate limiting responds after threshold
- [ ] SSL certificate valid and auto-renewing
- [ ] Logs collecting properly
- [ ] Backups running

**Test Endpoints:**
```bash
# Health
curl https://your-domain.com/api/v1/health

# Chat
curl -X POST https://your-domain.com/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Test question","language":"en"}'

# Error handling
curl -X POST https://your-domain.com/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"invalid":"data"}'
```

### 8. Team Training & Documentation
- [ ] Team trained on deployment procedure
- [ ] Runbook documented and accessible
- [ ] On-call rotation configured
- [ ] Escalation paths defined
- [ ] Rollback procedure tested

---

## 🎯 Post-Deployment Tasks

### Immediate (Day of Deployment)
- [ ] Monitor error logs for first 2 hours
- [ ] Verify no spike in errors or latency
- [ ] Confirm backups completed successfully
- [ ] Check SSL certificate is valid
- [ ] Monitor CPU/memory usage

### First Week
- [ ] Review error logs for patterns
- [ ] Check response time trends
- [ ] Verify rate limiting is working
- [ ] Test health check notifications
- [ ] Review access patterns
- [ ] Check for security alerts

### Ongoing
- [ ] Weekly performance review meeting
- [ ] Monthly security audit
- [ ] Quarterly API key rotation
- [ ] Regular backup restoration test
- [ ] Dependency security updates
- [ ] Performance optimization review

---

## 🚨 Rollback Triggers

Deploy to previous version if:
- [ ] Error rate > 1%
- [ ] Response time > 30 seconds average
- [ ] Health check failing
- [ ] Critical security issue discovered
- [ ] Data loss or corruption detected

**Rollback Command:**
```bash
git revert HEAD
npm run build
pm2 restart kisan-api
```

---

## 📊 Success Metrics

After deployment, monitor these metrics:

| Metric | Target | Current |
|--------|--------|---------|
| Uptime | 99.9% | — |
| Error Rate | <0.1% | — |
| Avg Response Time | <15s | — |
| Health Check Success | 100% | — |
| SSL Certificate Valid | Yes | — |
| Backup Success | 100% | — |

---

## 📞 Deployment Team

| Role | Name | Contact |
|------|------|---------|
| Deployment Lead | — | — |
| Technical Lead | — | — |
| On-Call Support | — | — |
| Operations Manager | — | — |

---

## 🔐 Security Checklist

Before going live:
- [ ] No `.env` files in git history
- [ ] API keys rotated/unique for production
- [ ] HTTPS enforced (redirect HTTP to HTTPS)
- [ ] Security headers present
- [ ] Rate limiting configured
- [ ] CORS properly restricted
- [ ] Error messages don't leak sensitive info
- [ ] Logging doesn't capture PII
- [ ] Firewall rules implemented
- [ ] Backup encryption enabled

---

## ✨ Launch Approval

By signing below, you confirm:
- All items checked and verified
- Team trained and ready
- Rollback procedure tested
- Monitoring configured
- Support team on-call

**Technical Lead:**
Name: _________________ Date: ___________ Signature: ___________

**Operations Manager:**
Name: _________________ Date: ___________ Signature: ___________

**Project Manager:**
Name: _________________ Date: ___________ Signature: ___________

---

## 📝 Deployment Notes

```
[Space for deployment-specific notes]

Time Started: __________
Time Completed: __________
Issues Encountered: __________
Resolution: __________
Lessons Learned: __________
```

---

**Status:** Ready for production deployment  
**Last Updated:** 2026-12-11  
**Next Review:** [After deployment]
