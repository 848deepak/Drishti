# Deployment Guide

This guide covers different deployment options for the Cyber Threat Detection Platform.

## 🚀 Quick Deployment Options

### Option 1: Vercel (Recommended for MVP)

1. **Fork/Clone the repository**
2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Vercel will automatically detect Next.js

3. **Configure Environment Variables**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   HUGGINGFACE_API_KEY=your_huggingface_key
   VIRUSTOTAL_API_KEY=your_virustotal_key
   JWT_SECRET=your_jwt_secret
   ENCRYPTION_KEY=your_encryption_key
   ```

4. **Deploy**
   - Click "Deploy" in Vercel dashboard
   - Your app will be live at `https://your-app.vercel.app`

### Option 2: Docker (On-Premises)

1. **Build the image**
   ```bash
   docker build -t cyber-threat-detection .
   ```

2. **Run with environment variables**
   ```bash
   docker run -d \
     --name cyber-threat-app \
     -p 3000:3000 \
     -e NEXT_PUBLIC_SUPABASE_URL=your_url \
     -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key \
     -e SUPABASE_SERVICE_ROLE_KEY=your_service_key \
     cyber-threat-detection
   ```

3. **Access the application**
   - Open http://localhost:3000

### Option 3: Docker Compose (Full Stack)

1. **Create environment file**
   ```bash
   cp env.template .env
   # Edit .env with your configuration
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Access services**
   - Main app: http://localhost:3000
   - Grafana: http://localhost:3001 (admin/admin)
   - Prometheus: http://localhost:9090

## 🏗️ Production Deployment

### Prerequisites

1. **Supabase Project Setup**
   ```sql
   -- Run the schema.sql in Supabase SQL editor
   -- Enable Row Level Security
   -- Configure storage buckets
   ```

2. **API Keys Setup**
   - Hugging Face API key (optional)
   - VirusTotal API key (optional)
   - MalwareBazaar API key (optional)

3. **Domain and SSL**
   - Configure custom domain
   - Set up SSL certificates
   - Configure DNS records

### Environment Configuration

#### Required Variables
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
JWT_SECRET=your_secure_jwt_secret
ENCRYPTION_KEY=your_32_character_encryption_key
```

#### Optional Variables
```env
HUGGINGFACE_API_KEY=your_huggingface_key
VIRUSTOTAL_API_KEY=your_virustotal_key
MALWAREDOMAINLIST_API_KEY=your_malwaredomainlist_key
OPENAI_API_KEY=your_openai_key
```

### Security Configuration

1. **Supabase Security**
   - Enable Row Level Security (RLS)
   - Configure CORS settings
   - Set up rate limiting
   - Enable audit logging

2. **Application Security**
   - Configure secure headers
   - Enable HTTPS only
   - Set up CSP (Content Security Policy)
   - Configure rate limiting

3. **Database Security**
   - Use connection pooling
   - Enable SSL connections
   - Regular security updates
   - Backup and recovery procedures

## 📊 Monitoring Setup

### Prometheus Configuration

1. **Create prometheus.yml**
   ```yaml
   global:
     scrape_interval: 15s
   
   scrape_configs:
     - job_name: 'cyber-threat-app'
       static_configs:
         - targets: ['app:3000']
   ```

2. **Start Prometheus**
   ```bash
   docker run -d \
     --name prometheus \
     -p 9090:9090 \
     -v $(pwd)/prometheus.yml:/etc/prometheus/prometheus.yml \
     prom/prometheus
   ```

### Grafana Configuration

1. **Create datasource configuration**
   ```yaml
   datasources:
     - name: Prometheus
       type: prometheus
       url: http://prometheus:9090
   ```

2. **Import dashboards**
   - Import pre-configured dashboards
   - Configure alerting rules
   - Set up notification channels

## 🔧 Maintenance

### Regular Tasks

1. **Security Updates**
   ```bash
   npm audit fix
   docker pull cyber-threat-detection:latest
   ```

2. **Database Maintenance**
   - Regular backups
   - Index optimization
   - Query performance monitoring

3. **Monitoring**
   - Check application health
   - Review error logs
   - Monitor resource usage

### Backup Procedures

1. **Database Backup**
   ```bash
   # Supabase automatic backups
   # Manual backup via Supabase dashboard
   ```

2. **Application Backup**
   ```bash
   # Code repository backup
   # Environment configuration backup
   # SSL certificates backup
   ```

### Scaling Considerations

1. **Horizontal Scaling**
   - Use load balancers
   - Implement session management
   - Configure database connection pooling

2. **Vertical Scaling**
   - Monitor resource usage
   - Upgrade server specifications
   - Optimize application performance

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Check Supabase URL and keys
   - Verify network connectivity
   - Check RLS policies

2. **Authentication Issues**
   - Verify JWT secret
   - Check Supabase auth configuration
   - Review user permissions

3. **File Upload Issues**
   - Check Supabase storage configuration
   - Verify file size limits
   - Check CORS settings

### Log Analysis

1. **Application Logs**
   ```bash
   docker logs cyber-threat-app
   ```

2. **Database Logs**
   - Check Supabase dashboard
   - Review query performance
   - Monitor connection pools

3. **Monitoring Logs**
   ```bash
   docker logs prometheus
   docker logs grafana
   ```

## 📈 Performance Optimization

### Frontend Optimization

1. **Next.js Optimization**
   - Enable static generation
   - Implement code splitting
   - Optimize images

2. **Bundle Optimization**
   - Analyze bundle size
   - Remove unused dependencies
   - Implement tree shaking

### Backend Optimization

1. **API Optimization**
   - Implement caching
   - Optimize database queries
   - Use connection pooling

2. **Database Optimization**
   - Create proper indexes
   - Optimize query performance
   - Monitor slow queries

## 🔐 Security Hardening

### Production Security Checklist

- [ ] Enable HTTPS only
- [ ] Configure secure headers
- [ ] Set up CSP
- [ ] Enable rate limiting
- [ ] Configure CORS properly
- [ ] Use strong secrets
- [ ] Enable audit logging
- [ ] Regular security updates
- [ ] Monitor for vulnerabilities
- [ ] Implement backup procedures

### Compliance Requirements

1. **Data Protection**
   - Implement data encryption
   - Configure data retention
   - Enable audit trails

2. **Access Control**
   - Role-based permissions
   - Session management
   - Multi-factor authentication

3. **Monitoring**
   - Security event logging
   - Incident response procedures
   - Regular security assessments

---

For additional support, refer to the main README.md or create an issue in the repository.
