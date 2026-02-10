// ==================== CONFIGURATION ====================
const CONFIG = {
    API_URL: 'http://localhost:5000',
    SOCKET_URL: 'http://localhost:5000',
    JITSI_DOMAIN: 'meet.jitsi.isconf.com'
};

// ==================== UTILITIES ====================
const Utils = {
    formatTime: (date) => {
        const d = new Date(date);
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    },

    formatDate: (date) => {
        return new Date(date).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: new Date(date).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
        });
    },

    getInitials: (name) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    },

    showNotification: (title, options = {}) => {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, options);
        }
    },

    requestNotificationPermission: async () => {
        if ('Notification' in window && Notification.permission === 'default') {
            await Notification.requestPermission();
        }
    }
};

// ==================== STORAGE MANAGEMENT ====================
const Storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error('Storage error:', e);
        }
    },

    get: (key) => {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch (e) {
            return null;
        }
    },

    remove: (key) => {
        localStorage.removeItem(key);
    },

    clear: () => {
        localStorage.clear();
    }
};

// ==================== API CLIENT ====================
const APIClient = {
    request: async (endpoint, options = {}) => {
        const url = `${CONFIG.API_URL}${endpoint}`;
        const token = Storage.get('auth_token');
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers
            });

            if (!response.ok && response.status === 401) {
                AuthManager.logout();
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return null;
        }
    },

    post: (endpoint, data, options = {}) => {
        return APIClient.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
            ...options
        });
    },

    get: (endpoint, options = {}) => {
        return APIClient.request(endpoint, {
            method: 'GET',
            ...options
        });
    },

    put: (endpoint, data, options = {}) => {
        return APIClient.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
            ...options
        });
    },

    delete: (endpoint, options = {}) => {
        return APIClient.request(endpoint, {
            method: 'DELETE',
            ...options
        });
    }
};

// ==================== UI MANAGERS ====================
const UIManager = {
    showLoadingSpinner: () => {
        document.getElementById('loading-spinner').classList.remove('hidden');
    },

    hideLoadingSpinner: () => {
        document.getElementById('loading-spinner').classList.add('hidden');
    },

    showToast: (message, type = 'info') => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.remove(), 3000);
    },

    showModal: (modalId) => {
        document.getElementById(modalId).classList.remove('hidden');
    },

    hideModal: (modalId) => {
        document.getElementById(modalId).classList.add('hidden');
    },

    show: (elementId) => {
        document.getElementById(elementId).classList.remove('hidden');
    },

    hide: (elementId) => {
        document.getElementById(elementId).classList.add('hidden');
    },

    switchTab: (tabName) => {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.add('hidden');
        });
        document.getElementById(`${tabName}-tab`).classList.remove('hidden');
    }
};

// ==================== AUTHENTICATION MANAGER ====================
const AuthManager = {
    currentUser: null,

    init: () => {
        const token = Storage.get('auth_token');
        const user = Storage.get('current_user');
        
        if (token && user) {
            AuthManager.currentUser = user;
            AppManager.showChatInterface();
        } else {
            AppManager.showAuthInterface();
        }
    },

    login: async (email, password) => {
        UIManager.showLoadingSpinner();
        const response = await APIClient.post('/api/auth/login', { email, password });
        UIManager.hideLoadingSpinner();

        if (response && response.token) {
            Storage.set('auth_token', response.token);
            // Support different backend response shapes
            const userObj = response.user || {
                id: response.user_id,
                email: response.email,
                name: response.full_name || response.name
            };
            Storage.set('current_user', userObj);
            AuthManager.currentUser = userObj;
            UIManager.showToast('Logged in successfully', 'success');
            AppManager.showChatInterface();
            return true;
        } else {
            UIManager.showToast('Login failed', 'error');
            return false;
        }
    },

    signup: async (fullName, email, password, confirmPassword) => {
        if (password !== confirmPassword) {
            UIManager.showToast('Passwords do not match', 'error');
            return false;
        }

        UIManager.showLoadingSpinner();
        const response = await APIClient.post('/api/auth/register', { 
            full_name: fullName,
            email, 
            password 
        });
        UIManager.hideLoadingSpinner();

        if (response && response.token) {
            Storage.set('auth_token', response.token);
            const userObj = response.user || {
                id: response.user_id,
                email: response.email,
                name: response.full_name || response.name
            };
            Storage.set('current_user', userObj);
            AuthManager.currentUser = userObj;
            UIManager.showToast('Account created successfully', 'success');
            AppManager.showChatInterface();
            return true;
        } else {
            UIManager.showToast('Signup failed', 'error');
            return false;
        }
    },

    logout: () => {
        Storage.clear();
        AuthManager.currentUser = null;
        AppManager.showAuthInterface();
        UIManager.showToast('Logged out successfully', 'success');
    }
};

// ==================== CHAT MANAGER ====================
const ChatManager = {
    currentConversation: null,
    conversations: [],
    messages: [],

    loadConversations: async () => {
        const response = await APIClient.get('/conversations');
        if (response && response.conversations) {
            ChatManager.conversations = response.conversations;
            ChatManager.renderConversations();
        }
    },

    renderConversations: () => {
        const container = document.getElementById('conversations-container');
        container.innerHTML = '';

        ChatManager.conversations.forEach(conv => {
            const div = document.createElement('div');
            div.className = 'conversation-item';
            if (ChatManager.currentConversation?.id === conv.id) {
                div.classList.add('active');
            }

            const lastMessage = conv.last_message || 'No messages yet';
            div.innerHTML = `
                <div class="conversation-avatar">
                    <div class="avatar" style="background-color: #5B6FFF;">
                        ${Utils.getInitials(conv.name)}
                    </div>
                </div>
                <div class="conversation-info">
                    <div class="conversation-name">${conv.name}</div>
                    <div class="conversation-preview">${lastMessage}</div>
                </div>
                <div class="conversation-time">${conv.last_message_time ? Utils.formatTime(conv.last_message_time) : ''}</div>
            `;

            div.onclick = () => ChatManager.selectConversation(conv);
            container.appendChild(div);
        });
    },

    selectConversation: async (conversation) => {
        ChatManager.currentConversation = conversation;
        UIManager.show('chat-area');
        UIManager.hide('empty-state');
        
        document.getElementById('chat-title').textContent = conversation.name;
        document.getElementById('chat-subtitle').textContent = `${conversation.members?.length || 0} members`;
        
        await ChatManager.loadMessages();
        ChatManager.renderConversations();
    },

    loadMessages: async () => {
        if (!ChatManager.currentConversation) return;

        const response = await APIClient.get(`/conversations/${ChatManager.currentConversation.id}/messages`);
        if (response && response.messages) {
            ChatManager.messages = response.messages;
            ChatManager.renderMessages();
        }
    },

    renderMessages: () => {
        const container = document.getElementById('messages-container');
        container.innerHTML = '';

        ChatManager.messages.forEach(msg => {
            const div = document.createElement('div');
            div.className = `message ${msg.sender_id === AuthManager.currentUser?.id ? 'sent' : 'received'}`;

            let content = msg.content;
            if (msg.type === 'file') {
                content = `<a href="${msg.file_url}" target="_blank">${msg.file_name}</a>`;
            } else if (msg.type === 'image') {
                content = `<img src="${msg.file_url}" alt="Image" style="max-width: 300px;">`;
            }

            div.innerHTML = `
                <div class="message-content">
                    <div class="message-text">${content}</div>
                    <div class="message-time">${Utils.formatTime(msg.created_at)}</div>
                </div>
            `;

            container.appendChild(div);
        });

        container.scrollTop = container.scrollHeight;
    },

    sendMessage: async (content, type = 'text') => {
        if (!ChatManager.currentConversation || !content.trim()) return;

        const response = await APIClient.post(`/conversations/${ChatManager.currentConversation.id}/messages`, {
            content,
            type
        });

        if (response) {
            document.getElementById('message-input').value = '';
            await ChatManager.loadMessages();
        }
    }
};

// ==================== CALLS MANAGER ====================
const CallManager = {
    isCallActive: false,
    jitsiApi: null,

    initiateVideoCall: (conversationId) => {
        const roomName = `chatapp-${conversationId}-${Date.now()}`;
        CallManager.startJitsiCall(roomName, true);
    },

    initiateVoiceCall: (conversationId) => {
        const roomName = `chatapp-${conversationId}-${Date.now()}`;
        CallManager.startJitsiCall(roomName, false);
    },

    startJitsiCall: (roomName, withVideo = true) => {
        const options = {
            roomName: roomName,
            width: '100%',
            height: '100%',
            parentNode: document.getElementById('video-call-panel'),
            configOverwrite: {
                startAudioOnly: !withVideo
            },
            interfaceConfigOverwrite: {
                DEFAULT_BACKGROUND: '#000',
                SHOW_JITSI_WATERMARK: false
            },
            userInfo: {
                displayName: AuthManager.currentUser?.name || 'User'
            }
        };

        if (window.JitsiMeetExternalAPI) {
            UIManager.show('video-call-container');
            CallManager.isCallActive = true;
            CallManager.jitsiApi = new window.JitsiMeetExternalAPI(CONFIG.JITSI_DOMAIN, options);

            CallManager.jitsiApi.addEventListener('videoConferenceLeft', () => {
                CallManager.endCall();
            });
        }
    },

    endCall: () => {
        if (CallManager.jitsiApi) {
            CallManager.jitsiApi.dispose();
            CallManager.jitsiApi = null;
        }
        UIManager.hide('video-call-container');
        CallManager.isCallActive = false;
    }
};

// ==================== NOTIFICATIONS MANAGER ====================
const NotificationManager = {
    notifications: [],

    loadNotifications: async () => {
        const response = await APIClient.get('/notifications');
        if (response && response.notifications) {
            NotificationManager.notifications = response.notifications;
            NotificationManager.renderNotifications();
            NotificationManager.updateBadge();
        }
    },

    renderNotifications: () => {
        const container = document.getElementById('notifications-list');
        container.innerHTML = '';

        NotificationManager.notifications.forEach(notif => {
            const div = document.createElement('div');
            div.className = 'notification-item';
            div.innerHTML = `
                <div class="notification-content">
                    <div class="notification-title">${notif.title}</div>
                    <div class="notification-message">${notif.message}</div>
                    <div class="notification-time">${Utils.formatTime(notif.created_at)}</div>
                </div>
            `;
            container.appendChild(div);
        });
    },

    updateBadge: () => {
        const unreadCount = NotificationManager.notifications.filter(n => !n.read).length;
        const badge = document.getElementById('notification-badge');
        if (unreadCount > 0) {
            badge.textContent = unreadCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
};

// ==================== APP MANAGER ====================
const AppManager = {
    init: () => {
        // Request notification permission
        Utils.requestNotificationPermission();

        // Initialize auth
        AuthManager.init();

        // Setup event listeners
        AppManager.setupEventListeners();
    },

    showAuthInterface: () => {
        UIManager.show('auth-container');
        UIManager.hide('chat-container');
        document.getElementById('login-page').classList.remove('hidden');
    },

    showChatInterface: () => {
        UIManager.hide('auth-container');
        UIManager.show('chat-container');
        
        // Update user profile display
        if (AuthManager.currentUser) {
            document.getElementById('user-name-sidebar').textContent = AuthManager.currentUser.name;
            document.getElementById('user-avatar-sidebar').textContent = Utils.getInitials(AuthManager.currentUser.name);
        }

        // Load initial data
        ChatManager.loadConversations();
        NotificationManager.loadNotifications();
    },

    setupEventListeners: () => {
        // Auth form handlers
        document.getElementById('login-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            await AuthManager.login(email, password);
        });

        document.getElementById('signup-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fullName = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            const confirmPassword = document.getElementById('signup-confirm').value;
            await AuthManager.signup(fullName, email, password, confirmPassword);
        });

        // Chat controls
        document.getElementById('send-btn')?.addEventListener('click', () => {
            const content = document.getElementById('message-input').value;
            ChatManager.sendMessage(content);
        });

        document.getElementById('message-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const content = document.getElementById('message-input').value;
                ChatManager.sendMessage(content);
            }
        });

        // Call buttons
        document.getElementById('call-video-btn')?.addEventListener('click', () => {
            if (ChatManager.currentConversation) {
                CallManager.initiateVideoCall(ChatManager.currentConversation.id);
            }
        });

        document.getElementById('call-voice-btn')?.addEventListener('click', () => {
            if (ChatManager.currentConversation) {
                CallManager.initiateVoiceCall(ChatManager.currentConversation.id);
            }
        });

        document.getElementById('end-call-btn')?.addEventListener('click', () => {
            CallManager.endCall();
        });

        // Logout
        document.getElementById('logout-btn')?.addEventListener('click', () => {
            AuthManager.logout();
        });

        // Navigation tabs
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const tab = btn.dataset.tab;
                UIManager.switchTab(tab);
                
                if (tab === 'notifications') {
                    NotificationManager.loadNotifications();
                }
            });
        });

        // Settings
        document.getElementById('settings-btn')?.addEventListener('click', () => {
            UIManager.showModal('settings-modal');
        });

        // New conversation
        document.getElementById('new-chat-btn')?.addEventListener('click', () => {
            UIManager.showModal('new-conv-modal');
        });

        document.getElementById('new-conversation-btn')?.addEventListener('click', () => {
            UIManager.showModal('new-conv-modal');
        });
    }
};

// ==================== GLOBAL FUNCTIONS ====================
function switchAuthPage(page) {
    document.querySelectorAll('.auth-page').forEach(p => p.classList.add('hidden'));
    document.getElementById(`${page}-page`).classList.remove('hidden');
}

function showTerms() {
    UIManager.showModal('terms-modal');
    // Load terms from API
    document.getElementById('terms-content').innerHTML = `
        <h3>Terms and Conditions</h3>
        <p>By using ChatApp, you agree to these terms and conditions. Please read them carefully.</p>
        <h4>1. Use License</h4>
        <p>Permission is granted to temporarily download one copy of the materials (information or software) on ChatApp for personal, non-commercial transitory viewing only.</p>
        <h4>2. Disclaimer</h4>
        <p>The materials on ChatApp are provided on an 'as is' basis. ChatApp makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.</p>
        <h4>3. Limitations</h4>
        <p>In no event shall ChatApp or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on ChatApp.</p>
    `;
}

function closeTermsModal() {
    UIManager.hideModal('terms-modal');
}

function closeSettingsModal() {
    UIManager.hideModal('settings-modal');
}

function closeNewConvModal() {
    UIManager.hideModal('new-conv-modal');
}

// ==================== INITIALIZE APP ====================
document.addEventListener('DOMContentLoaded', () => {
    AppManager.init();
});
