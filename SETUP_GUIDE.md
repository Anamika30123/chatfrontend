# ChatApp - Complete Setup Guide

This comprehensive guide will walk you through setting up ChatApp for development and production.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Frontend Setup](#frontend-setup)
4. [Backend Setup](#backend-setup)
5. [Database Setup](#database-setup)
6. [Configuration](#configuration)
7. [Running the Application](#running-the-application)
8. [Deployment](#deployment)
9. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- **Node.js** 14+ (for frontend development server)
- **Python** 3.9+ (for backend)
- **PostgreSQL** 12+ (for database)
- **Git** (for version control)
- **Docker** (optional, for containerized deployment)

### External Services
- **Supabase Account** (for database and storage)
- **Gmail or SMTP Service** (for email functionality)
- **Jitsi Meet** (free video conferencing)

### Accounts to Create
1. [Supabase](https://supabase.com) - Create free account
2. [Gmail](https://mail.google.com) - For email sending (optional)

---

## Quick Start

### Using Docker (Easiest)

```bash
# Clone repository
git clone <repository-url>
cd chatapp

# Create .env file
cp .env.example .env
# Edit .env with your configuration

# Start all services
docker-compose up -d

# Initialize database
docker-compose exec backend python -c "from app import app; app.cli.invoke()"

# Access application
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# Database: localhost:5432
```

### Manual Setup

```bash
# Frontend
python -m http.server 3000 &

# Backend (in another terminal)
pip install -r requirements.txt
python app.py
```

---

## Frontend Setup

### 1. File Structure
```
chatapp/
├── index.html          # Main HTML file
├── styles/
│   ├── globals.css
│   ├── auth.css
│   ├── chat.css
│   ├── calls.css
│   └── notifications.css
├── js/
│   ├── config.js       # UPDATE THIS
│   ├── api-client.js
│   ├── utils.js
│   ├── auth.js
│   ├── chat.js
│   ├── calls.js
│   ├── notifications.js
│   ├── media.js
│   └── app.js
├── sw.js               # Service Worker
└── index.html
```

### 2. Configure Frontend

Edit `js/config.js`:

```javascript
const CONFIG = {
    // Update to your backend URL
    API_BASE_URL: 'http://localhost:5000/api',  // Dev
    // API_BASE_URL: 'https://your-domain.com/api',  // Production
    
    // Supabase (if using)
    SUPABASE_URL: 'https://your-project.supabase.co',
    SUPABASE_ANON_KEY: 'your-anon-key',
    
    // Jitsi (optional, default is public instance)
    JITSI_DOMAIN: 'meet.jitsi.isconf.com',
    
    // Application settings
    APP_NAME: 'ChatApp',
    APP_VERSION: '1.0.0',
    
    // Feature toggles
    FEATURES: {
        VOICE_CALLS: true,
        VIDEO_CALLS: true,
        FILE_SHARING: true,
        LOCATION_SHARING: true,
        DARK_MODE: true,
        PUSH_NOTIFICATIONS: true,
    }
};
```

### 3. Serve Frontend

**Development:**
```bash
# Using Python
python -m http.server 3000

# Using Node.js
npx http-server -p 3000

# Using Docker
docker-compose up frontend
```

Access at: `http://localhost:3000`

---

## Backend Setup

### 1. Create Python Virtual Environment

```bash
# Linux/Mac
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Create Environment File

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Flask
FLASK_ENV=development
FLASK_DEBUG=True
SECRET_KEY=your-super-secret-key-change-this

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key

# Email (Gmail example)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SENDER_EMAIL=your-email@gmail.com
SENDER_PASSWORD=your-app-specific-password

# Frontend
FRONTEND_URL=http://localhost:3000
```

### 4. Get Supabase Credentials

1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Go to Settings → API
4. Copy Project URL and anon public key
5. Paste into `.env`

### 5. Get Gmail App Password

1. Enable 2-factor authentication on Gmail
2. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Generate app password for Mail
4. Copy 16-character password
5. Paste into `.env` as `SENDER_PASSWORD`

---

## Database Setup

### Option 1: Using Supabase (Recommended)

1. Create Supabase project
2. Go to SQL Editor
3. Create new query
4. Copy contents of `database_schema.sql`
5. Paste and execute

### Option 2: Local PostgreSQL

```bash
# Create database
createdb chatapp

# Initialize schema
psql -U postgres -d chatapp -f database_schema.sql

# Verify tables
psql -U postgres -d chatapp -c "\dt"
```

### Option 3: Docker PostgreSQL

```bash
# Start PostgreSQL container
docker run -d \
  --name chatapp-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=chatapp \
  -v chatapp-data:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:15-alpine

# Initialize schema
docker exec -i chatapp-postgres psql -U postgres -d chatapp < database_schema.sql
```

---

## Configuration

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| FLASK_ENV | Flask environment | development/production |
| SECRET_KEY | JWT secret key | your-secret-key |
| SUPABASE_URL | Supabase project URL | https://xxx.supabase.co |
| SUPABASE_KEY | Supabase anon key | xxx |
| SMTP_SERVER | Email server | smtp.gmail.com |
| SMTP_PORT | Email port | 587 |
| SENDER_EMAIL | Email address | your@gmail.com |
| SENDER_PASSWORD | Email password | app-password |
| FRONTEND_URL | Frontend URL | http://localhost:3000 |

### Database Tables

The application uses these main tables:

- `users` - User accounts
- `conversations` - Chat conversations
- `messages` - Messages
- `calls` - Call records
- `friendships` - Friend connections
- `notifications` - User notifications
- `media_files` - Uploaded files
- `user_profiles` - User profiles
- `user_sessions` - Active sessions

---

## Running the Application

### Development Mode

**Terminal 1 - Frontend:**
```bash
python -m http.server 3000
# or
npm install -g http-server && http-server -p 3000
```

**Terminal 2 - Backend:**
```bash
python app.py
```

**Terminal 3 - Database (if local):**
```bash
# Already running if using docker-compose or hosted
```

Access:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- API Docs: http://localhost:5000/api/health

### Using Docker Compose

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Remove all data
docker-compose down -v
```

---

## Deployment

### Deploy to Heroku

#### Frontend (via Vercel or GitHub Pages)

1. **Vercel:**
```bash
npm install -g vercel
vercel --prod
```

2. **GitHub Pages:**
```bash
git add .
git commit -m "Deploy ChatApp"
git push origin main
```

#### Backend (via Heroku)

1. Create Heroku account
2. Install Heroku CLI
3. Create `Procfile`:
```
web: gunicorn app:app
```

4. Deploy:
```bash
heroku create chatapp-backend
heroku config:set SECRET_KEY=your-key
heroku config:set SUPABASE_URL=your-url
heroku config:set SUPABASE_KEY=your-key
heroku config:set SENDER_EMAIL=your-email
heroku config:set SENDER_PASSWORD=your-password
git push heroku main
```

### Deploy with Docker

1. Build image:
```bash
docker build -t chatapp:latest .
```

2. Push to registry:
```bash
docker tag chatapp:latest yourusername/chatapp:latest
docker push yourusername/chatapp:latest
```

3. Deploy to cloud service (AWS, GCP, Azure, DigitalOcean, etc.)

### AWS Deployment

```bash
# Using Elastic Beanstalk
eb init chatapp
eb create chatapp-env
eb deploy

# Using EC2
# Connect to instance
ssh -i key.pem ec2-user@instance-ip

# Install dependencies
sudo yum install python3 python3-pip postgresql
pip3 install -r requirements.txt

# Run with systemd or supervisor
```

---

## Troubleshooting

### Frontend Issues

**"Cannot GET /"**
- Make sure you're serving files on correct port
- Check if index.html exists in current directory
- Try: `python -m http.server 3000` from project root

**"API connection failed"**
- Verify backend is running on correct port
- Check `API_BASE_URL` in `js/config.js`
- Check browser console for error messages

**"Blank page or missing styles"**
- Hard refresh page (Ctrl+Shift+R)
- Check browser console for CSS/JS errors
- Verify all style and script files are loaded

### Backend Issues

**"ModuleNotFoundError: No module named 'flask'"**
- Activate virtual environment: `source venv/bin/activate`
- Install dependencies: `pip install -r requirements.txt`

**"Connection refused to Supabase"**
- Verify Supabase URL is correct
- Check Supabase project is active
- Verify network connectivity

**"SMTP authentication failed"**
- For Gmail: Use app-specific password, not regular password
- Enable "Less secure apps" if not using 2FA
- Check SMTP_SERVER and SMTP_PORT are correct

### Database Issues

**"Could not connect to database"**
- Verify PostgreSQL is running
- Check connection string in .env
- Verify database exists: `psql -U postgres -l`

**"Table does not exist"**
- Run database_schema.sql
- Check all tables were created: `psql -U postgres -d chatapp -c "\dt"`

**"Permission denied"**
- Check PostgreSQL user has correct permissions
- Verify .env credentials match database setup

### Call Issues

**"Video call not working"**
- Check microphone/camera permissions in browser
- Verify Jitsi domain is accessible
- Try different browser
- Check firewall settings

**"No audio/video"**
- Check device permissions
- Test devices in browser settings
- Ensure microphone/camera are not used by another app

---

## Performance Optimization

### Frontend
- Use CDN for static files
- Minify CSS and JavaScript
- Lazy load images
- Use service worker caching

### Backend
- Add database indexes (included in schema)
- Use connection pooling
- Cache frequently accessed data
- Use load balancing

### Database
- Regular backups
- Monitor slow queries
- Optimize indexes
- Archive old data

---

## Security Checklist

- [ ] Change SECRET_KEY in production
- [ ] Use HTTPS/SSL in production
- [ ] Enable CORS properly for production domain
- [ ] Validate all user inputs
- [ ] Use strong passwords
- [ ] Keep dependencies updated
- [ ] Use environment variables for secrets
- [ ] Enable RLS policies in Supabase
- [ ] Regular security updates
- [ ] Monitor for suspicious activity

---

## Support & Resources

- **Documentation:** See README.md
- **API Reference:** See API Endpoints in README.md
- **Database Schema:** See database_schema.sql
- **Issues:** Check GitHub issues or create new one
- **Email:** support@chatapp.com

---

**Version:** 1.0.0
**Last Updated:** 2024
**License:** MIT
