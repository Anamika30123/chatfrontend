// ==================== API CLIENT ====================

const CONFIG = {
    API_BASE_URL: 'https://api.example.com',
    STORAGE_KEYS: {
        AUTH_TOKEN: 'auth_token'
    },
    REQUEST_TIMEOUT: 5000,
    MESSAGES_LIMIT: 20
};

class APIClient {
    constructor() {
        this.baseURL = CONFIG.API_BASE_URL;
        this.token = this.getToken();
        this.requestQueue = [];
        this.isOnline = navigator.onLine;
        
        // Listen for online/offline events
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.processQueue();
        });
        window.addEventListener('offline', () => {
            this.isOnline = false;
        });
    }

    // Get stored token
    getToken() {
        return localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    }

    // Set token
    setToken(token) {
        this.token = token;
        localStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
    }

    // Clear token
    clearToken() {
        this.token = null;
        localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    }

    // Make request with error handling
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const config = {
            method: options.method || 'GET',
            headers,
            ...options
        };

        if (options.body && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await Promise.race([
                fetch(url, config),
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Request timeout')), CONFIG.REQUEST_TIMEOUT)
                )
            ]);

            // Handle token expiration
            if (response.status === 401) {
                this.clearToken();
                window.location.href = '/';
                throw new Error('Session expired');
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            
            // Queue request if offline
            if (!this.isOnline) {
                this.requestQueue.push({ endpoint, options });
                throw new Error('Offline - request queued');
            }
            
            throw error;
        }
    }

    // Process queued requests when back online
    async processQueue() {
        while (this.requestQueue.length > 0) {
            const { endpoint, options } = this.requestQueue.shift();
            try {
                await this.request(endpoint, options);
            } catch (error) {
                console.error('Failed to process queued request:', error);
                this.requestQueue.unshift({ endpoint, options });
                break;
            }
        }
    }

    // ==================== AUTHENTICATION ====================

    async register(email, password, fullName) {
        return this.request('/auth/register', {
            method: 'POST',
            body: { email, password, full_name: fullName }
        });
    }

    async login(email, password) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        
        if (response.token) {
            this.setToken(response.token);
        }
        
        return response;
    }

    async logout() {
        try {
            await this.request('/auth/logout', { method: 'POST' });
        } finally {
            this.clearToken();
        }
    }

    async verifyEmail(token) {
        return this.request('/auth/verify-email', {
            method: 'POST',
            body: { token }
        });
    }

    async forgotPassword(email) {
        return this.request('/auth/forgot-password', {
            method: 'POST',
            body: { email }
        });
    }

    async resetPassword(token, newPassword) {
        return this.request('/auth/reset-password', {
            method: 'POST',
            body: { token, new_password: newPassword }
        });
    }

    async acceptTerms() {
        return this.request('/auth/accept-terms', { method: 'POST' });
    }

    // ==================== USERS ====================

    async getCurrentUser() {
        return this.request('/users/me');
    }

    async getUser(userId) {
        return this.request(`/users/${userId}`);
    }

    async updateUser(userId, data) {
        return this.request(`/users/${userId}`, {
            method: 'PUT',
            body: data
        });
    }

    async searchUsers(query) {
        return this.request(`/users/search?q=${encodeURIComponent(query)}`);
    }

    // ==================== CONVERSATIONS ====================

    async getConversations() {
        return this.request('/conversations');
    }

    async createConversation(participantIds, title = null) {
        return this.request('/conversations', {
            method: 'POST',
            body: { participant_ids: participantIds, title }
        });
    }

    async getMessages(conversationId, limit = CONFIG.MESSAGES_LIMIT, offset = 0) {
        return this.request(`/conversations/${conversationId}/messages?limit=${limit}&offset=${offset}`);
    }

    async sendMessage(conversationId, content, messageType = 'text', media = null) {
        return this.request(`/conversations/${conversationId}/messages`, {
            method: 'POST',
            body: {
                content,
                message_type: messageType,
                ...media
            }
        });
    }

    async markMessageRead(messageId) {
        return this.request(`/messages/${messageId}/read`, { method: 'PUT' });
    }

    // ==================== CALLS ====================

    async initiateCall(conversationId, callType) {
        return this.request('/calls', {
            method: 'POST',
            body: { conversation_id: conversationId, call_type: callType }
        });
    }

    async acceptCall(callId) {
        return this.request(`/calls/${callId}/accept`, { method: 'PUT' });
    }

    async rejectCall(callId) {
        return this.request(`/calls/${callId}/reject`, { method: 'PUT' });
    }

    async endCall(callId) {
        return this.request(`/calls/${callId}/end`, { method: 'PUT' });
    }

    // ==================== FRIENDSHIPS ====================

    async sendFriendRequest(userId) {
        return this.request('/friendships/request', {
            method: 'POST',
            body: { user_id: userId }
        });
    }

    async acceptFriendRequest(friendshipId) {
        return this.request(`/friendships/${friendshipId}/accept`, { method: 'PUT' });
    }

    async getFriends() {
        return this.request('/friends');
    }

    // ==================== NOTIFICATIONS ====================

    async getNotifications(limit = 50, unread = false) {
        return this.request(`/notifications?limit=${limit}&unread=${unread}`);
    }

    async markNotificationRead(notificationId) {
        return this.request(`/notifications/${notificationId}/read`, { method: 'PUT' });
    }

    // ==================== MEDIA ====================

    async uploadMedia(file, conversationId) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('conversation_id', conversationId);

        const headers = {};
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await Promise.race([
                fetch(`${this.baseURL}/media/upload`, {
                    method: 'POST',
                    headers,
                    body: formData
                }),
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Request timeout')), CONFIG.REQUEST_TIMEOUT)
                )
            ]);

            if (!response.ok) {
                throw new Error('Upload failed');
            }

            return await response.json();
        } catch (error) {
            console.error('Upload Error:', error);
            throw error;
        }
    }
}

// Create global instance
const apiClient = new APIClient();
