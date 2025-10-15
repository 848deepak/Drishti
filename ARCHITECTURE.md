# Cyber Threat Detection Platform - Architecture Documentation

## 🏗️ System Architecture Overview

The Cyber Threat Detection Platform is built using a modern, scalable architecture that combines Next.js 14 with Supabase for rapid development and deployment. The system is designed to handle real-time threat analysis with AI/ML capabilities while maintaining high security standards.

## 📋 Architecture Components

### Frontend Layer
```
┌─────────────────────────────────────────────────────────────┐
│                    Next.js 14 Frontend                     │
├─────────────────────────────────────────────────────────────┤
│ • React 18 with App Router                                 │
│ • TypeScript for type safety                               │
│ • Tailwind CSS for styling                                 │
│ • Radix UI for accessible components                       │
│ • Real-time state management                               │
└─────────────────────────────────────────────────────────────┘
```

### Backend Layer
```
┌─────────────────────────────────────────────────────────────┐
│                  Next.js API Routes                        │
├─────────────────────────────────────────────────────────────┤
│ • Serverless functions for scalability                     │
│ • RESTful API endpoints                                    │
│ • Authentication middleware                                │
│ • Input validation and sanitization                        │
│ • Error handling and logging                               │
└─────────────────────────────────────────────────────────────┘
```

### AI/ML Layer
```
┌─────────────────────────────────────────────────────────────┐
│                    AI/ML Services                          │
├─────────────────────────────────────────────────────────────┤
│ • Hugging Face Inference API                               │
│ • Custom threat detection models                           │
│ • Real-time analysis pipelines                             │
│ • Explainable AI (SHAP/LIME)                               │
│ • Human-in-the-loop workflows                              │
└─────────────────────────────────────────────────────────────┘
```

### Data Layer
```
┌─────────────────────────────────────────────────────────────┐
│                    Supabase Platform                       │
├─────────────────────────────────────────────────────────────┤
│ • PostgreSQL database                                      │
│ • Real-time subscriptions                                  │
│ • Row-level security (RLS)                                 │
│ • Encrypted file storage                                   │
│ • Built-in authentication                                  │
└─────────────────────────────────────────────────────────────┘
```

### External Integrations
```
┌─────────────────────────────────────────────────────────────┐
│                Threat Intelligence APIs                    │
├─────────────────────────────────────────────────────────────┤
│ • VirusTotal for URL/file analysis                         │
│ • MalwareBazaar for hash checking                          │
│ • OpenCTI for threat correlation                           │
│ • MISP for IOC management                                  │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow Architecture

### 1. User Authentication Flow
```
User → Login Page → Supabase Auth → JWT Token → Protected Routes
```

### 2. Incident Submission Flow
```
User → Incident Form → API Route → AI Analysis → Database → Alert Generation
```

### 3. Real-time Analysis Flow
```
Input → Preprocessing → AI Models → Risk Scoring → Classification → Storage
```

### 4. Dashboard Data Flow
```
User Request → API Route → Database Query → Data Processing → Chart Generation
```

## 🗄️ Database Schema

### Core Tables

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  role user_role DEFAULT 'user',
  profile JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Incidents Table
```sql
CREATE TABLE incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  type incident_type NOT NULL,
  content TEXT NOT NULL,
  file_path TEXT,
  file_hash TEXT,
  risk_score DECIMAL(3,2) DEFAULT 0.0,
  severity severity_level DEFAULT 'low',
  status incident_status DEFAULT 'pending',
  analysis_result JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Alerts Table
```sql
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  incident_id UUID REFERENCES incidents(id),
  user_id UUID REFERENCES users(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  severity severity_level NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  mitigation_steps TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Threat Intelligence Table
```sql
CREATE TABLE threat_intelligence (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type threat_type NOT NULL,
  value TEXT NOT NULL,
  source TEXT NOT NULL,
  confidence DECIMAL(3,2) DEFAULT 0.0,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(type, value)
);
```

## 🔐 Security Architecture

### Authentication & Authorization
```
┌─────────────────────────────────────────────────────────────┐
│                Security Layers                             │
├─────────────────────────────────────────────────────────────┤
│ 1. Supabase Auth (JWT tokens)                              │
│ 2. Role-based access control (RBAC)                        │
│ 3. Row-level security policies                             │
│ 4. API route middleware                                    │
│ 5. Input validation & sanitization                         │
└─────────────────────────────────────────────────────────────┘
```

### Data Protection
```
┌─────────────────────────────────────────────────────────────┐
│                Data Security                               │
├─────────────────────────────────────────────────────────────┤
│ • AES-256 encryption at rest                               │
│ • TLS 1.3 encryption in transit                            │
│ • Secure file storage with encryption                      │
│ • Audit logging for all operations                         │
│ • Data retention policies                                  │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Deployment Architecture

### Development Environment
```
┌─────────────────────────────────────────────────────────────┐
│                Local Development                           │
├─────────────────────────────────────────────────────────────┤
│ • Next.js dev server (localhost:3000)                      │
│ • Supabase local instance                                  │
│ • Hot reloading and debugging                              │
│ • Environment variables (.env.local)                       │
└─────────────────────────────────────────────────────────────┘
```

### Production Environment (Vercel)
```
┌─────────────────────────────────────────────────────────────┐
│                Vercel Deployment                           │
├─────────────────────────────────────────────────────────────┤
│ • Serverless functions                                     │
│ • Global CDN distribution                                  │
│ • Automatic scaling                                        │
│ • Built-in monitoring                                      │
│ • SSL/TLS termination                                      │
└─────────────────────────────────────────────────────────────┘
```

### On-Premises Deployment (Docker)
```
┌─────────────────────────────────────────────────────────────┐
│                Docker Deployment                           │
├─────────────────────────────────────────────────────────────┤
│ • Containerized application                                │
│ • Docker Compose orchestration                             │
│ • Prometheus + Grafana monitoring                          │
│ • Reverse proxy (nginx)                                    │
│ • SSL certificate management                               │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 API Architecture

### RESTful API Design
```
┌─────────────────────────────────────────────────────────────┐
│                    API Endpoints                           │
├─────────────────────────────────────────────────────────────┤
│ Authentication:                                            │
│   POST /api/auth/signup                                    │
│   POST /api/auth/signin                                    │
│   POST /api/auth/signout                                   │
│                                                             │
│ Incidents:                                                 │
│   GET    /api/incidents                                    │
│   POST   /api/incidents                                    │
│   GET    /api/incidents/[id]                               │
│   PUT    /api/incidents/[id]                               │
│   DELETE /api/incidents/[id]                               │
│   POST   /api/incidents/analyze                            │
│                                                             │
│ Alerts:                                                    │
│   GET /api/alerts                                          │
│   PUT /api/alerts                                          │
│                                                             │
│ Dashboard:                                                 │
│   GET /api/dashboard/stats                                 │
└─────────────────────────────────────────────────────────────┘
```

### Request/Response Flow
```
Client Request → Middleware → Route Handler → Service Layer → Database → Response
```

## 🤖 AI/ML Architecture

### Model Pipeline
```
┌─────────────────────────────────────────────────────────────┐
│                AI/ML Pipeline                              │
├─────────────────────────────────────────────────────────────┤
│ Input → Preprocessing → Model Inference → Postprocessing   │
│                                                             │
│ Text Analysis:                                             │
│   • Hugging Face DistilBERT                               │
│   • Sentiment analysis                                     │
│   • Social engineering detection                           │
│                                                             │
│ URL Analysis:                                              │
│   • URL structure analysis                                 │
│   • Domain reputation checking                             │
│   • VirusTotal integration                                 │
│                                                             │
│ File Analysis:                                             │
│   • Hash calculation (SHA-256, MD5)                       │
│   • MalwareBazaar lookup                                   │
│   • Static analysis                                        │
└─────────────────────────────────────────────────────────────┘
```

### Risk Scoring Algorithm
```
Risk Score = (Base Risk + Model Confidence + External Intel + User Context) / 4
```

## 📊 Monitoring & Observability

### Application Monitoring
```
┌─────────────────────────────────────────────────────────────┐
│                Monitoring Stack                            │
├─────────────────────────────────────────────────────────────┤
│ • Prometheus for metrics collection                        │
│ • Grafana for visualization                                │
│ • Application logs (structured logging)                    │
│ • Error tracking and alerting                              │
│ • Performance monitoring                                   │
└─────────────────────────────────────────────────────────────┘
```

### Key Metrics
- Request rate and response times
- Error rates and status codes
- Database query performance
- AI model inference times
- User activity and engagement

## 🔧 Configuration Management

### Environment Variables
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# AI/ML APIs
HUGGINGFACE_API_KEY=
OPENAI_API_KEY=

# Threat Intelligence
VIRUSTOTAL_API_KEY=
MALWAREDOMAINLIST_API_KEY=

# Security
JWT_SECRET=
ENCRYPTION_KEY=

# Monitoring
PROMETHEUS_ENDPOINT=
GRAFANA_ENDPOINT=
```

### Feature Flags
- AI model selection
- External API integrations
- Advanced analytics features
- Experimental UI components

## 🚀 Scalability Considerations

### Horizontal Scaling
- Stateless API design
- Database connection pooling
- CDN for static assets
- Load balancing

### Vertical Scaling
- Serverless auto-scaling
- Database optimization
- Caching strategies
- Resource monitoring

### Performance Optimization
- Code splitting and lazy loading
- Image optimization
- Database indexing
- Query optimization

## 🔒 Compliance & Governance

### Data Protection
- DPDPA 2023 compliance
- Data minimization principles
- User consent management
- Right to deletion

### Audit & Logging
- Comprehensive audit trails
- Immutable log storage
- Compliance reporting
- Security event monitoring

### Access Control
- Role-based permissions
- Principle of least privilege
- Regular access reviews
- Multi-factor authentication

## 🛠️ Development Workflow

### Code Organization
```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── dashboard/        # Dashboard components
│   └── auth/             # Authentication components
├── lib/                  # Utility libraries
│   ├── supabase.ts       # Database client
│   ├── auth.ts           # Authentication utilities
│   ├── ai-analysis.ts    # AI/ML functions
│   └── utils.ts          # General utilities
└── hooks/                # Custom React hooks
```

### Testing Strategy
- Unit tests for utilities and components
- Integration tests for API routes
- End-to-end tests for user workflows
- Performance testing for scalability

### CI/CD Pipeline
```
Code Push → Linting → Testing → Build → Deploy → Monitoring
```

## 📈 Future Enhancements

### Planned Features
- Blockchain-based audit logging
- Federated learning capabilities
- Advanced visualization tools
- Mobile application
- SIEM integration

### Technical Improvements
- Microservices architecture
- Event-driven architecture
- Advanced caching strategies
- Real-time collaboration features

---

This architecture provides a solid foundation for the Cyber Threat Detection Platform while maintaining flexibility for future enhancements and scalability requirements.
