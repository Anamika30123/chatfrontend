# 🚀 ChatApp - Quick Start Guide

This is a complete real-time chat application with video/voice calls, messaging, media sharing, and notifications.

## ⚙️ Prerequisites

- **Python 3.9+** - [Download](https://www.python.org/downloads/)
- **Node.js 14+** (optional, for advanced features) - [Download](https://nodejs.org/)

## 📦 Installation & Setup

### Step 1: Install Python Dependencies

```bash
# On macOS/Linux
pip3 install -r requirements.txt

# On Windows
pip install -r requirements.txt
```

### Step 2: Start the Backend Server

Open a terminal and run:

```bash
# On macOS/Linux
python3 backend.py

# On Windows
python backend.py
```

You should see:
```
Starting ChatApp Backend on http://localhost:5000
```

### Step 3: Start the Frontend

Open another terminal and run a simple HTTP server:

```bash
# On macOS/Linux
python3 -m http.server 3000

# On Windows  
python -m http.server 3000
```

### Step 4: Access the Application

Open your web browser and navigate to:
```
http://localhost:3000
```

## 🎯 Features

✅ **Authentication**
- User registration with email verification
- Secure login/logout
- Password reset functionality
- JWT token-based authentication

✅ **Real-time Messaging**
- Text messages
- File & image sharing
- Message history
- Read receipts (coming soon)

✅ **Voice & Video Calls**
- One-on-one video calls
- Voice-only calls
- Integrated Jitsi Meet
- Call history tracking

✅ **Notifications**
- Real-time notification system
- Browser notifications
- Notification history
- Read/unread status

✅ **Conversations**
- Direct messaging
- Group conversations
- Conversation search
- Member management

✅ **Progressive Web App**
- Works offline (partial)
- Install as app
- Push notifications
- Service Worker support

## 🔑 First-Time Setup

1. **Create an Account**
   - Click "Sign Up"
   - Enter your name, email, and password
   - Confirm your details

2. **Log In**
   - Use your registered email and password

3. **Start a Conversation**
   - Click the "+" button to create a new conversation
   - Search for other users by email
   - Select users and create the conversation

4. **Send Messages**
   - Type your message
   - Press Enter or click the send button
   - Attach files using the paperclip icon

## 📞 Making Calls

1. **Select a Conversation**
   - Click on any conversation from the list

2. **Start a Call**
   - Click the video icon for video call
   - Click the phone icon for voice call

3. **End Call**
   - Click the red phone icon to end

## 🗂️ Project Structure

```
chatapp/
├── index.html                 # Main HTML file
├── backend.py               # Flask backend server
├── js/
│   └── app.js              # Complete frontend app (all-in-one)
├── styles/
│   ├── globals.css         # Global styles
│   ├── auth.css            # Auth page styles
│   ├── chat.css            # Chat interface styles
│   ├── calls.css           # Video/voice call styles
│   └── notifications.css   # Notification styles
├── database_schema.sql     # Database schema (for reference)
└── requirements.txt        # Python dependencies
```

## 🔧 Configuration

### Backend Configuration

Edit `backend.py` or set environment variables:

```bash
export SECRET_KEY="your-secret-key"
export FLASK_ENV="development"
```

### Frontend Configuration

Edit the `CONFIG` object in `js/app.js`:

```javascript
const CONFIG = {
    API_URL: 'http://localhost:5000',
    SOCKET_URL: 'http://localhost:5000',
    JITSI_DOMAIN: 'meet.jitsi.isconf.com'
};
```

## 🐛 Troubleshooting

### "Page is blank"
- Ensure backend is running on port 5000
- Check browser console (F12) for errors
- Clear browser cache (Ctrl+Shift+Delete)

### "API Error" or "Connection refused"
- Start the backend: `python3 backend.py`
- Ensure port 5000 is not in use
- Check firewall settings

### "Calls not working"
- Jitsi Meet requires internet connection
- Check microphone/camera permissions
- Try a different browser

### "Database errors"
- Delete `chatapp.db` to reset database
- Restart the backend
- Database will be recreated automatically

## 📊 Database

The application uses **SQLite** for simplicity. Database file: `chatapp.db`

### Main Tables:
- `users` - User accounts and profiles
- `conversations` - Chat conversations
- `messages` - Chat messages
- `notifications` - User notifications
- `calls` - Call history

## 🔐 Security Notes

⚠️ **Development Only**: This backend uses a simple secret key. For production:
1. Change `SECRET_KEY` in `backend.py`
2. Use environment variables for sensitive data
3. Enable HTTPS
4. Implement rate limiting
5. Add input validation

## 🚀 Deployment

### Deploy Backend (Render.com example)
1. Push code to GitHub
2. Connect repository to Render
3. Set runtime to Python
4. Add start command: `python backend.py`

### Deploy Frontend (Vercel example)
1. Push code to GitHub
2. Import repository in Vercel
3. No build step needed
4. Update `CONFIG.API_URL` to your backend URL

## 📝 Test Credentials

Create test accounts through the signup form. Each account gets a unique ID and is stored in SQLite.

## 🆘 Need Help?

Check the browser console (F12) for detailed error messages:
- **Network tab**: Check API requests
- **Console tab**: View JavaScript errors
- **Application tab**: Check LocalStorage and ServiceWorker

## 📚 Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Python, Flask, Flask-CORS
- **Database**: SQLite3
- **Authentication**: JWT, BCrypt
- **Video Calls**: Jitsi Meet API
- **Real-time**: WebSocket ready (backend prepared)
- **PWA**: Service Workers, Web Manifest

## 📄 License

MIT License - Feel free to use and modify

## 🎉 Enjoy Your Chat Application!

You now have a fully functional real-time chat application. Happy coding!
