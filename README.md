# ChatApp - Real-time Chat Application

A comprehensive, production-ready real-time chat application built with vanilla HTML, CSS, JavaScript (frontend) and Python Flask (backend), featuring video/voice calls, file sharing, push notifications, and more.

## 🌟 Features

### Core Features
- **Authentication System**
  - User registration & login with email verification
  - Password reset functionality
  - Terms and conditions acceptance
  - Secure session management with JWT

- **Real-time Messaging**
  - Instant message delivery
  - Message read receipts (sent, delivered, read)
  - Typing indicators
  - Message search functionality
  - Emoji support

- **Media Sharing**
  - Photo sharing (multiple images)
  - Video sharing
  - Document sharing (PDF, DOC, DOCX, etc.)
  - Voice note recording and playback
  - Location sharing with coordinates

- **Communication**
  - Video calls via Jitsi Meet integration
  - Voice calls with WebRTC
  - In-app call interface
  - Call history and notifications

- **User Management**
  - User profiles with avatar, bio, and status
  - Friend management with requests
  - User search by email or name
  - Online/offline status tracking

- **Notifications**
  - Real-time push notifications
  - Notification history and management
  - Toast notifications for actions
  - Desktop notifications support

- **UI/UX**
  - Clean, modern interface inspired by WhatsApp
  - Light/Dark theme support
  - Fully responsive design (mobile & desktop)
  - Smooth animations and transitions
  - Accessibility features

- **PWA Features**
  - Service Worker for offline support
  - Web manifest for app installation
  - Offline message queueing
  - Background sync capabilities

## 🏗️ Architecture

### Frontend Structure
```
frontend/
├── index.html              # Main HTML file
├── styles/
│   ├── globals.css         # Global styles and CSS variables
│   ├── auth.css            # Authentication UI styles
│   ├── chat.css            # Chat interface styles
│   ├── calls.css           # Video/voice call styles
│   └── notifications.css   # Notification styles
├── js/
│   ├── config.js           # Configuration and constants
│   ├── api-client.js       # API client with request handling
│   ├── utils.js            # Utility functions and helpers
│   ├── auth.js             # Authentication management
│   ├── chat.js             # Chat functionality
│   ├── calls.js            # Video/voice call management
│   ├── notifications.js    # Notification management
│   ├── media.js            # Media handling and recording
│   └── app.js              # Main application initialization
└── sw.js                   # Service Worker for PWA

```

### Backend Structure
```
backend/
├── app.py                  # Flask application with all routes
├── database_schema.sql     # PostgreSQL database schema
├── requirements.txt        # Python dependencies
└── .env.example            # Environment variables template
```

### Database Schema
The application uses PostgreSQL with comprehensive tables:
- `users` - User accounts and authentication
- `user_profiles` - User profile information
- `conversations` - Chat conversations (1-to-1 and group)
- `conversation_members` - Members in each conversation
- `messages` - All messages with metadata
- `message_receipts` - Message delivery/read status
- `calls` - Voice and video call records
- `call_participants` - Call participant information
- `friendships` - Friend connections and requests
- `notifications` - User notifications
- `media_files` - Uploaded media metadata
- `password_reset_tokens` - Password reset tokens
- `user_sessions` - Active user sessions
- `terms_acceptance` - Terms acceptance tracking

## 🚀 Getting Started

### Prerequisites
- Node.js 14+ or Python 3.9+
- PostgreSQL 12+
- Supabase account (for database and storage)
- Git

### Backend Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd chatapp
```

2. **Create Python virtual environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Setup environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. **Initialize database**
```bash
# Connect to PostgreSQL and run database_schema.sql
psql -U postgres -d your_database -f database_schema.sql
```

6. **Run Flask server**
```bash
python app.py
```

Server will start on `http://localhost:5000`

### Frontend Setup

1. **Configure frontend**
   - Edit `js/config.js` to update API_BASE_URL and other settings
   - Update Supabase credentials if needed

2. **Serve the application**
   - For development: Use any HTTP server
   ```bash
   python -m http.server 3000
   # or
   npx http-server -p 3000
   ```

3. **Open in browser**
   - Navigate to `http://localhost:3000`

## 📋 Configuration

### Backend Configuration (.env)
```
FLASK_ENV=production
SECRET_KEY=your-secret-key
SUPABASE_URL=your-supabase-url
SUPABASE_KEY=your-supabase-key
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SENDER_EMAIL=your-email
SENDER_PASSWORD=your-password
FRONTEND_URL=http://localhost:3000
```

### Frontend Configuration (js/config.js)
```javascript
const CONFIG = {
    API_BASE_URL: 'http://localhost:5000/api',
    SUPABASE_URL: 'your-supabase-url',
    SUPABASE_ANON_KEY: 'your-anon-key',
    JITSI_DOMAIN: 'meet.jitsi.isconf.com',
    // ... other configurations
};
```

## 🔐 Security Features

- **Password Security**: Passwords hashed with bcrypt
- **JWT Authentication**: Secure token-based authentication
- **CORS Protection**: Cross-origin request handling
- **Input Validation**: Comprehensive input validation
- **SQL Injection Prevention**: Parameterized queries
- **HTTPS Support**: Ready for SSL/TLS
- **Session Management**: Secure session tokens
- **Rate Limiting**: Ready for implementation

## 🎨 UI/UX Features

- **Color System**: Primary color (#5B6FFF), Secondary (#00BCD4), Accent (#FF6B6B)
- **Typography**: DM Sans (body) and Archivo (headings)
- **Responsive Design**: Mobile-first approach with breakpoints for all devices
- **Smooth Animations**: CSS transitions and animations for better UX
- **Theme Support**: Light and dark mode with persistent preference

## 📱 Mobile Optimization

- Responsive layout that adapts to all screen sizes
- Touch-friendly buttons and inputs
- Bottom navigation bar for mobile
- Optimized keyboard handling
- PWA support for app-like experience

## 🔄 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/verify-email` - Verify email address
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/accept-terms` - Accept terms

### Users
- `GET /api/users/me` - Get current user
- `GET /api/users/<id>` - Get user profile
- `PUT /api/users/<id>` - Update user profile
- `GET /api/users/search` - Search users

### Conversations
- `GET /api/conversations` - Get all conversations
- `POST /api/conversations` - Create conversation
- `GET /api/conversations/<id>/messages` - Get messages
- `POST /api/conversations/<id>/messages` - Send message
- `PUT /api/messages/<id>/read` - Mark message as read

### Calls
- `POST /api/calls` - Initiate call
- `PUT /api/calls/<id>/accept` - Accept call
- `PUT /api/calls/<id>/reject` - Reject call
- `PUT /api/calls/<id>/end` - End call

### Friendships
- `POST /api/friendships/request` - Send friend request
- `PUT /api/friendships/<id>/accept` - Accept request
- `GET /api/friends` - Get friends list

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/<id>/read` - Mark as read

### Media
- `POST /api/media/upload` - Upload media file

## 📦 Deployment

### Heroku Deployment (Backend)
```bash
heroku create your-app-name
heroku config:set FLASK_ENV=production SECRET_KEY=your-key
git push heroku main
```

### Vercel Deployment (Frontend)
```bash
vercel --prod
```

### Docker Deployment
```bash
docker build -t chatapp .
docker run -p 5000:5000 chatapp
```

## 🧪 Testing

### Manual Testing Checklist
- [ ] Registration and email verification
- [ ] Login and logout
- [ ] Password reset flow
- [ ] Send text messages
- [ ] Share media (photos, videos, documents)
- [ ] Initiate video/voice calls
- [ ] Search users and send friend requests
- [ ] Receive and manage notifications
- [ ] Theme switching
- [ ] Offline functionality
- [ ] Mobile responsiveness

## 🐛 Troubleshooting

### Common Issues

**API Connection Failed**
- Check if backend is running on correct port
- Verify API_BASE_URL in config.js
- Check CORS settings in app.py

**Supabase Connection Error**
- Verify Supabase URL and key are correct
- Check Supabase project is active
- Review RLS policies if applicable

**Email Sending Failed**
- Verify SMTP credentials are correct
- Check email service provider allows SMTP
- For Gmail, use app-specific password

**Video Call Not Working**
- Check microphone/camera permissions
- Verify Jitsi domain is accessible
- Check firewall/network settings

## 📚 Documentation

- **API Documentation**: See API Endpoints section above
- **Database Schema**: See database_schema.sql
- **Code Documentation**: Inline comments in source files
- **Configuration Guide**: See configuration section

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Commit your changes
5. Push to the branch
6. Open a pull request

## 📄 License

This project is licensed under the MIT License.

## 🎯 Future Enhancements

- [ ] Group chat features
- [ ] Message reactions and replies
- [ ] Voice-to-text transcription
- [ ] Video message recording
- [ ] Screen sharing during calls
- [ ] Message encryption (E2E)
- [ ] Story/status features
- [ ] Bot integration
- [ ] Payment integration
- [ ] Advanced search and filters
- [ ] Message forwarding
- [ ] Chat backup and export

## 📞 Support

For support, email support@chatapp.com or open an issue on GitHub.

## 🙏 Acknowledgments

- Jitsi Meet for video conferencing
- Supabase for backend services
- Font Awesome for icons
- Google Fonts for typography

---

**Built with ❤️ for real-time communication**
