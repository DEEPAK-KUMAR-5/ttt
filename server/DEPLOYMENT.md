# Altitude Prep Backend - Deployment Guide

## Overview

This guide covers the deployment of the Altitude Prep backend API to production environments.

## Prerequisites

- Node.js 18+
- MongoDB 4.4+
- PM2 (for process management)
- Nginx (for reverse proxy)

## Environment Setup

### 1. Environment Variables

Create a `.env` file with the following variables:

```bash
# Application
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/altitude-prep
MONGODB_MAX_POOL_SIZE=10
MONGODB_MIN_POOL_SIZE=2
MONGODB_MAX_IDLE_TIME=30000
MONGODB_SERVER_SELECTION_TIMEOUT=5000
MONGODB_SOCKET_TIMEOUT=45000

# JWT
JWT_SECRET=your-super-secure-jwt-secret-key-here
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-key-here
JWT_EXPIRE=1h
JWT_REFRESH_EXPIRE=7d

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Redis removed - caching not implemented

# Trial Period
TRIAL_PERIOD_DAYS=7

# Subscription Tiers
FREE_TIER_TESTS_PER_MONTH=5
BASIC_TIER_TESTS_PER_MONTH=50
PREMIUM_TIER_TESTS_PER_MONTH=-1
```

### 2. Security Considerations

- Use strong, unique JWT secrets (minimum 32 characters)
- Enable MongoDB authentication
- Use HTTPS in production
- Set up proper firewall rules
- Regular security updates

## Database Setup

### 1. MongoDB Configuration

```bash
# Install MongoDB
sudo apt-get install mongodb

# Start MongoDB service
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Create database user
mongo
use altitude-prep
db.createUser({
  user: "altitude_user",
  pwd: "secure_password",
  roles: ["readWrite"]
})
```

### 2. Database Indexes

The application will automatically create necessary indexes on startup. For production, consider:

```javascript
// Additional production indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ subscriptionId: 1 });
db.tests.createIndex({ user: 1, createdAt: -1 });
db.questions.createIndex({ subject: 1, topic: 1, difficulty: 1 });
```

## Application Deployment

### 1. Using PM2

```bash
# Install PM2 globally
npm install -g pm2

# Install dependencies
npm install --production

# Start application
pm2 start src/app.js --name "altitude-prep-api"

# Save PM2 configuration
pm2 save
pm2 startup
```

### 2. PM2 Configuration

Create `ecosystem.config.js`:

```javascript
module.exports = {
	apps: [
		{
			name: "altitude-prep-api",
			script: "src/app.js",
			instances: "max",
			exec_mode: "cluster",
			env: {
				NODE_ENV: "development",
				PORT: 5000,
			},
			env_production: {
				NODE_ENV: "production",
				PORT: 5000,
			},
			error_file: "./logs/err.log",
			out_file: "./logs/out.log",
			log_file: "./logs/combined.log",
			time: true,
			max_memory_restart: "1G",
			node_args: "--max-old-space-size=1024",
		},
	],
};
```

### 3. Using Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

USER node

CMD ["node", "src/app.js"]
```

Create `docker-compose.yml`:

```yaml
version: "3.8"

services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/altitude-prep
    depends_on:
      - mongo
    restart: unless-stopped

  mongo:
    image: mongo:4.4
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=password
    volumes:
      - mongo_data:/data/db
    restart: unless-stopped

  # Redis removed - caching not implemented

volumes:
  mongo_data:
```

## Nginx Configuration

Create `/etc/nginx/sites-available/altitude-prep`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL Configuration
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://localhost:5000/api/health;
        access_log off;
    }
}
```

## Monitoring and Logging

### 1. Log Management

```bash
# Create logs directory
mkdir -p logs

# Set up log rotation
sudo nano /etc/logrotate.d/altitude-prep
```

Log rotation configuration:

```
/var/www/altitude-prep/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 2. Health Monitoring

The application provides health check endpoints:

- `GET /api/health` - Basic health check
- `GET /api/health/detailed` - Detailed system information

### 3. Performance Monitoring

Monitor key metrics:

- Response times
- Error rates
- Memory usage
- Database query performance
- Request throughput

## Backup Strategy

### 1. Database Backup

```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --db altitude-prep --out /backups/mongodb/$DATE
tar -czf /backups/mongodb/$DATE.tar.gz /backups/mongodb/$DATE
rm -rf /backups/mongodb/$DATE
```

### 2. Application Backup

```bash
# Backup application files
tar -czf /backups/app/altitude-prep-$DATE.tar.gz /var/www/altitude-prep
```

## Security Checklist

- [ ] HTTPS enabled with valid SSL certificate
- [ ] Strong JWT secrets configured
- [ ] MongoDB authentication enabled
- [ ] Firewall rules configured
- [ ] Regular security updates scheduled
- [ ] Rate limiting configured
- [ ] Input validation enabled
- [ ] CORS properly configured
- [ ] Security headers set
- [ ] Log monitoring in place

## Troubleshooting

### Common Issues

1. **Port already in use**

   ```bash
   sudo lsof -i :5000
   sudo kill -9 <PID>
   ```

2. **MongoDB connection failed**

   ```bash
   sudo systemctl status mongodb
   sudo systemctl restart mongodb
   ```

3. **High memory usage**

   ```bash
   pm2 restart altitude-prep-api
   ```

4. **SSL certificate issues**
   ```bash
   sudo nginx -t
   sudo systemctl reload nginx
   ```

## Maintenance

### Regular Tasks

- Monitor application logs
- Check database performance
- Update dependencies
- Review security logs
- Backup data
- Monitor disk space
- Check SSL certificate expiry

### Updates

1. Test updates in staging environment
2. Backup current version
3. Deploy updates during maintenance window
4. Monitor application after deployment
5. Rollback if issues occur

## Support

For deployment issues or questions:

- Check application logs: `pm2 logs altitude-prep-api`
- Review Nginx logs: `sudo tail -f /var/log/nginx/error.log`
- Monitor system resources: `htop` or `top`
- Check database status: `mongo --eval "db.stats()"`
