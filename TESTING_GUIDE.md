# Testing Guide for Cyber Threat Detection Platform

This guide provides comprehensive testing instructions for the Cyber Threat Detection Platform.

## 🚀 Quick Start Testing

### Prerequisites
1. **Node.js 18+** installed
2. **Supabase account** (free tier available)
3. **API keys** for external services (optional for basic testing)

### Setup Instructions

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd cyber-threat-detection
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp env.template .env.local
   ```
   
   Update `.env.local` with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   JWT_SECRET=your_secure_jwt_secret_here
   ENCRYPTION_KEY=your_32_character_encryption_key
   ```

3. **Set up Supabase Database**
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Copy and paste the contents of `supabase/schema.sql`
   - Execute the SQL to create tables and policies

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Access the Application**
   - Open http://localhost:3000
   - Create a new account or sign in

## 🧪 Feature Testing

### 1. Authentication Testing

#### User Registration
1. Navigate to the login page
2. Click "Don't have an account? Sign up"
3. Enter email and password
4. Check email for confirmation link
5. Verify account creation in Supabase dashboard

#### User Login
1. Enter valid credentials
2. Verify successful login and redirect to dashboard
3. Test magic link login option

#### Role-Based Access
1. Create users with different roles (user, analyst, admin)
2. Verify appropriate access levels for each role

### 2. Incident Submission Testing

#### Text Analysis
1. Navigate to "Submit Incident"
2. Select "Suspicious Text/Message"
3. Enter test text:
   ```
   URGENT: Your account has been suspended. Click here immediately to verify: http://suspicious-site.com/login
   ```
4. Submit and verify analysis results
5. Check risk score and severity classification

#### URL Analysis
1. Select "Suspicious URL"
2. Enter test URLs:
   - `http://bit.ly/suspicious-link`
   - `https://malicious-site.com/phishing`
3. Verify URL analysis and risk assessment

#### File Analysis
1. Select "Suspicious File"
2. Upload test files:
   - PDF documents
   - Image files
   - Text files
3. Verify file hash calculation and analysis

### 3. Dashboard Testing

#### Overview Dashboard
1. Verify statistics display correctly
2. Test timeframe filters (7d, 30d, 90d)
3. Check chart data accuracy
4. Verify recent incidents list

#### Incidents Management
1. View submitted incidents
2. Test filtering by type, severity, status
3. Verify search functionality
4. Test incident details view

#### Alerts System
1. Submit high-risk incidents
2. Verify alert generation
3. Test alert read/unread status
4. Check mitigation recommendations

### 4. AI/ML Testing

#### Honeytrap Detection
Test with various text samples:

**High Risk Examples:**
```
URGENT: Your bank account will be closed in 24 hours. Click here to verify: http://fake-bank.com
CONFIDENTIAL: Military operation details attached. Download immediately.
```

**Low Risk Examples:**
```
Hello, how are you today?
Meeting scheduled for tomorrow at 2 PM.
```

#### Phishing Detection
Test with various URLs:

**High Risk URLs:**
- `http://bit.ly/suspicious`
- `https://fake-bank-login.com`
- `http://192.168.1.100/malware`

**Low Risk URLs:**
- `https://google.com`
- `https://github.com`
- `https://stackoverflow.com`

#### Malware Detection
Test with various file types:
- Known malicious file hashes
- Clean files
- Suspicious file extensions

### 5. Security Testing

#### Authentication Security
1. Test with invalid credentials
2. Verify session management
3. Test role-based access controls
4. Verify API endpoint protection

#### Data Security
1. Verify data encryption
2. Test input validation
3. Check for SQL injection vulnerabilities
4. Verify XSS protection

#### File Upload Security
1. Test file size limits
2. Verify file type validation
3. Test malicious file uploads
4. Check storage encryption

## 🔧 API Testing

### Using cURL

#### Test Authentication
```bash
# Register user
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

#### Test Incident Submission
```bash
# Submit text incident
curl -X POST http://localhost:3000/api/incidents/analyze \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "type=text" \
  -F "content=URGENT: Click here to verify your account"
```

#### Test Dashboard Stats
```bash
curl -X GET http://localhost:3000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman

1. Import the API collection (create from the routes)
2. Set up environment variables
3. Test all endpoints systematically
4. Verify response formats and status codes

## 🐛 Common Issues and Solutions

### Build Errors
**Issue:** `supabaseUrl is required`
**Solution:** Ensure all environment variables are set in `.env.local`

**Issue:** TypeScript compilation errors
**Solution:** Run `npm run lint:fix` to auto-fix issues

### Runtime Errors
**Issue:** Database connection failed
**Solution:** Verify Supabase URL and keys are correct

**Issue:** Authentication not working
**Solution:** Check Supabase Auth configuration and RLS policies

### Performance Issues
**Issue:** Slow page loads
**Solution:** Check network requests and optimize queries

## 📊 Performance Testing

### Load Testing
1. Use tools like Artillery or k6
2. Test concurrent user scenarios
3. Monitor response times
4. Check database performance

### Stress Testing
1. Submit multiple incidents simultaneously
2. Test with large file uploads
3. Monitor memory usage
4. Check error handling

## 🔍 Security Testing

### Penetration Testing
1. Test for common vulnerabilities (OWASP Top 10)
2. Verify input validation
3. Test authentication bypass attempts
4. Check for information disclosure

### Compliance Testing
1. Verify DPDPA 2023 compliance
2. Check data retention policies
3. Test audit logging
4. Verify encryption standards

## 📈 Monitoring and Observability

### Application Monitoring
1. Check Prometheus metrics (if deployed)
2. Monitor Grafana dashboards
3. Review application logs
4. Track error rates

### Database Monitoring
1. Monitor query performance
2. Check connection pools
3. Review slow queries
4. Monitor storage usage

## 🚀 Deployment Testing

### Local Testing
1. Test with Docker Compose
2. Verify all services start correctly
3. Test inter-service communication
4. Check health endpoints

### Production Testing
1. Test Vercel deployment
2. Verify environment variables
3. Test domain configuration
4. Check SSL certificates

## 📝 Test Data

### Sample Incidents
```json
{
  "text_incidents": [
    "URGENT: Your account will be suspended. Click here: http://fake-bank.com",
    "CONFIDENTIAL: Military operation details. Download now.",
    "Hello, how are you doing today?"
  ],
  "url_incidents": [
    "http://bit.ly/suspicious-link",
    "https://malicious-site.com/phishing",
    "https://google.com"
  ],
  "file_incidents": [
    "suspicious.pdf",
    "malware.exe",
    "clean-document.docx"
  ]
}
```

### Test Users
```json
{
  "users": [
    {
      "email": "user@test.com",
      "password": "password123",
      "role": "user"
    },
    {
      "email": "analyst@test.com", 
      "password": "password123",
      "role": "analyst"
    },
    {
      "email": "admin@test.com",
      "password": "password123", 
      "role": "admin"
    }
  ]
}
```

## 🎯 Success Criteria

### Functional Testing
- [ ] All user stories work as expected
- [ ] Authentication and authorization work correctly
- [ ] Incident submission and analysis function properly
- [ ] Dashboard displays accurate data
- [ ] Alerts are generated appropriately

### Performance Testing
- [ ] Page load times < 3 seconds
- [ ] API response times < 1 second
- [ ] File uploads work for files up to 50MB
- [ ] System handles 100+ concurrent users

### Security Testing
- [ ] No critical security vulnerabilities
- [ ] Data is properly encrypted
- [ ] Access controls work correctly
- [ ] Audit logging is comprehensive

### Usability Testing
- [ ] Interface is intuitive and responsive
- [ ] Error messages are clear and helpful
- [ ] Mobile experience is satisfactory
- [ ] Accessibility requirements are met

---

For additional support or to report issues, please create an issue in the repository or contact the development team.
