# Cyber Threat Detection Platform

A comprehensive AI-powered cybersecurity threat detection and analysis platform designed for CERT-Army. This platform provides real-time analysis of suspicious text, URLs, and files using advanced machine learning models and threat intelligence integration.

## 🚀 Features

### Core Functionality
- **Multi-Modal Threat Analysis**: Analyze text messages, URLs, and files for malicious content
- **AI-Powered Detection**: Leverage Hugging Face models for honeytrap detection and social engineering analysis
- **Real-Time Risk Scoring**: Calculate and display risk scores with color-coded severity levels
- **Threat Intelligence Integration**: Connect with VirusTotal, MalwareBazaar, and other threat feeds
- **Role-Based Access Control**: Support for users, analysts, and administrators with appropriate permissions

### Security Features
- **End-to-End Encryption**: AES-256 encryption for data at rest and TLS 1.3 for data in transit
- **Row-Level Security**: Supabase RLS policies ensure data isolation and access control
- **Audit Logging**: Comprehensive logging of all user actions and system events
- **Secure File Upload**: Encrypted storage with hash-based malware detection

### User Experience
- **Responsive Design**: Modern, accessible UI built with Tailwind CSS
- **Real-Time Alerts**: Instant notifications for high-risk incidents
- **Dashboard Analytics**: Comprehensive statistics and trend analysis
- **Multi-Language Support**: English and Hindi language support

## 🏗️ Architecture

### Frontend
- **Next.js 14**: React framework with App Router and Server-Side Rendering
- **TypeScript**: Type-safe development with comprehensive type definitions
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Radix UI**: Accessible component primitives for complex UI elements

### Backend
- **Next.js API Routes**: Serverless functions for API endpoints
- **Supabase**: PostgreSQL database with real-time subscriptions and authentication
- **AI/ML Integration**: Hugging Face Inference API for natural language processing
- **Threat Intelligence APIs**: VirusTotal, MalwareBazaar, and OpenCTI integration

### Infrastructure
- **Vercel**: Primary deployment platform with automatic scaling
- **Docker**: Containerized deployment for on-premises installations
- **Prometheus + Grafana**: Monitoring and observability stack
- **Supabase Storage**: Encrypted file storage with CDN distribution

## 🛠️ Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- API keys for external services (optional for development)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cyber-threat-detection
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.template .env.local
   ```
   
   Update `.env.local` with your configuration:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   HUGGINGFACE_API_KEY=your_huggingface_key
   VIRUSTOTAL_API_KEY=your_virustotal_key
   ```

4. **Set up Supabase database**
   ```bash
   # Run the schema.sql file in your Supabase SQL editor
   cat supabase/schema.sql
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Docker Deployment

1. **Build and run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

2. **Access the application**
   - Main app: http://localhost:3000
   - Grafana: http://localhost:3001 (admin/admin)
   - Prometheus: http://localhost:9090

## 📊 Database Schema

### Core Tables

#### Users
- Extends Supabase auth.users with role-based permissions
- Stores profile information and organization details
- Supports user, analyst, and admin roles

#### Incidents
- Tracks all submitted threats (text, URL, file)
- Stores analysis results and risk scores
- Links to user submissions and analysis metadata

#### Alerts
- Real-time notifications for high-risk incidents
- Includes mitigation steps and severity levels
- Supports read/unread status tracking

#### Threat Intelligence
- Aggregated threat data from external sources
- Supports IOCs (domains, IPs, hashes, URLs)
- Confidence scoring and source attribution

#### Audit Logs
- Comprehensive activity logging
- Tracks user actions and system events
- Supports compliance and forensic analysis

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |
| `HUGGINGFACE_API_KEY` | Hugging Face API key | No |
| `VIRUSTOTAL_API_KEY` | VirusTotal API key | No |
| `JWT_SECRET` | JWT signing secret | Yes |
| `ENCRYPTION_KEY` | Data encryption key | Yes |

### API Configuration

The platform integrates with several external APIs:

- **Hugging Face**: For natural language processing and sentiment analysis
- **VirusTotal**: For URL and file hash reputation checking
- **MalwareBazaar**: For malware hash database queries
- **OpenCTI**: For threat intelligence correlation

## 🚀 Deployment

### Vercel Deployment (Recommended)

1. **Connect your repository to Vercel**
2. **Set environment variables in Vercel dashboard**
3. **Deploy automatically on git push**

### On-Premises Deployment

1. **Build the Docker image**
   ```bash
   docker build -t cyber-threat-detection .
   ```

2. **Run with environment variables**
   ```bash
   docker run -p 3000:3000 \
     -e NEXT_PUBLIC_SUPABASE_URL=your_url \
     -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key \
     cyber-threat-detection
   ```

### NIC Cloud Deployment

1. **Prepare Kubernetes manifests**
2. **Configure ingress and SSL certificates**
3. **Set up monitoring and logging**
4. **Deploy using kubectl or Helm**

## 📈 Monitoring

### Prometheus Metrics

The platform exposes metrics for:
- Request rates and response times
- Error rates and status codes
- Database connection pools
- AI model inference times
- File upload and processing metrics

### Grafana Dashboards

Pre-configured dashboards for:
- Application performance monitoring
- Security incident trends
- User activity analytics
- System resource utilization

## 🔒 Security

### Data Protection
- **Encryption at Rest**: AES-256 encryption for all stored data
- **Encryption in Transit**: TLS 1.3 for all network communications
- **Input Validation**: Comprehensive sanitization of user inputs
- **SQL Injection Prevention**: Parameterized queries and RLS policies

### Access Control
- **Authentication**: Supabase Auth with email/password and magic links
- **Authorization**: Role-based access control (RBAC)
- **Session Management**: Secure session handling with automatic expiration
- **API Security**: Rate limiting and request validation

### Compliance
- **GDPR Compliance**: Data minimization and user consent management
- **DPDPA 2023**: Indian data protection law compliance
- **Audit Trails**: Comprehensive logging for compliance reporting
- **Data Retention**: Configurable retention policies

## 🧪 Testing

### Running Tests

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

### Test Structure

- **Unit Tests**: Component and utility function testing
- **Integration Tests**: API endpoint and database testing
- **E2E Tests**: Full user workflow testing
- **Security Tests**: Vulnerability scanning and penetration testing

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/auth/signout` - User logout

### Incident Management

- `GET /api/incidents` - List incidents
- `POST /api/incidents` - Create incident
- `GET /api/incidents/[id]` - Get incident details
- `PUT /api/incidents/[id]` - Update incident
- `POST /api/incidents/analyze` - Analyze threat content

### Alert Management

- `GET /api/alerts` - List alerts
- `PUT /api/alerts` - Mark alerts as read

### Dashboard

- `GET /api/dashboard/stats` - Get dashboard statistics

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Development Guidelines

- Follow TypeScript best practices
- Write comprehensive tests for new features
- Update documentation for API changes
- Follow the existing code style and conventions

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- **Documentation**: Check this README and inline code comments
- **Issues**: Create a GitHub issue for bugs or feature requests
- **Security**: Report security vulnerabilities privately to the maintainers

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core threat detection functionality
- ✅ User authentication and authorization
- ✅ Basic dashboard and analytics
- ✅ File upload and analysis

### Phase 2 (Next)
- 🔄 Advanced threat intelligence integration
- 🔄 Machine learning model training pipeline
- 🔄 Real-time collaboration features
- 🔄 Mobile application

### Phase 3 (Future)
- 📋 Blockchain-based audit logging
- 📋 Federated learning capabilities
- 📋 Advanced visualization tools
- 📋 Integration with SIEM platforms

## 🙏 Acknowledgments

- **Supabase** for the backend infrastructure
- **Hugging Face** for AI model hosting
- **VirusTotal** for threat intelligence data
- **Next.js** team for the excellent framework
- **Tailwind CSS** for the utility-first CSS framework

---

**Built with ❤️ for CERT-Army cybersecurity operations**