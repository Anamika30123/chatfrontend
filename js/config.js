// ==================== CONFIGURATION ====================

const CONFIG = {
    // API Configuration
    API_BASE_URL: window.location.hostname === 'localhost' 
        ? 'http://localhost:5000/api'
        : 'https://your-backend-url.com/api',
    
    // Supabase Configuration (for real-time features)
    SUPABASE_URL: 'https://ekoaxcyvkknyylhlqtap.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrb2F4Y3l2a2tueXlsaGxxdGFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA3MTUxNDUsImV4cCI6MjA4NjI5MTE0NX0.wOUmTPZpNdnPsBnpkwo1Bs9CRpxqLAhkMzkAAq7MLkw',
    
    // Jitsi Configuration
    JITSI_DOMAIN: 'meet.jitsi.isconf.com',
    
    // Application Settings
    APP_NAME: 'ChatApp',
    APP_VERSION: '1.0.0',
    
    // Timeouts (in milliseconds)
    REQUEST_TIMEOUT: 30000,
    RECONNECT_INTERVAL: 5000,
    MESSAGE_RETRY_INTERVAL: 3000,
    TYPING_INDICATOR_TIMEOUT: 3000,
    
    // Storage Keys
    STORAGE_KEYS: {
        AUTH_TOKEN: 'chatapp_auth_token',
        USER_DATA: 'chatapp_user_data',
        THEME: 'chatapp_theme',
        CONVERSATIONS: 'chatapp_conversations',
        MESSAGES: 'chatapp_messages',
    },
    
    // Messages Per Page
    MESSAGES_LIMIT: 50,
    
    // Notification Settings
    NOTIFICATION_DURATION: 3000,
    
    // File Upload Limits
    MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
    ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'audio/mpeg', 'application/pdf', 'application/msword'],
    
    // Features
    FEATURES: {
        VOICE_CALLS: true,
        VIDEO_CALLS: true,
        FILE_SHARING: true,
        LOCATION_SHARING: true,
        DARK_MODE: true,
        PUSH_NOTIFICATIONS: true,
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
