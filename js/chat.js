// ==================== CHAT MODULE ====================

const Utils = {}; // Declare Utils variable
const CONFIG = {}; // Declare CONFIG variable
const apiClient = {}; // Declare apiClient variable
const authManager = {}; // Declare authManager variable
const callManager = {}; // Declare callManager variable

class ChatManager {
    constructor() {
        this.currentConversation = null;
        this.conversations = [];
        this.messages = [];
        this.typingUsers = new Set();
        this.messageRefreshInterval = null;
        
        this.initializeEventListeners();
        this.loadConversations();
        this.loadTheme();
    }

    initializeEventListeners() {
        // Navigation tabs
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.closest('.nav-btn').dataset.tab));
        });

        // Message input
        document.getElementById('message-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        document.getElementById('send-btn')?.addEventListener('click', () => this.sendMessage());

        // Attachment
        document.getElementById('attach-file-btn')?.addEventListener('click', () => {
            document.getElementById('file-input').click();
        });

        document.getElementById('file-input')?.addEventListener('change', (e) => this.handleFileUpload(e));

        // Location sharing
        document.getElementById('location-btn')?.addEventListener('click', () => this.shareLocation());

        // New conversation
        document.getElementById('new-chat-btn')?.addEventListener('click', () => this.openNewConvModal());
        document.getElementById('new-conversation-btn')?.addEventListener('click', () => this.openNewConvModal());

        // Search
        document.getElementById('chat-search')?.addEventListener('input', Utils.debounce((e) => this.searchConversations(e.target.value), 300));

        // Settings
        document.getElementById('settings-btn')?.addEventListener('click', () => this.openSettings());
        document.getElementById('save-profile-btn')?.addEventListener('click', () => this.saveProfile());

        // Calls
        document.getElementById('call-video-btn')?.addEventListener('click', () => this.initiateCall('video'));
        document.getElementById('call-voice-btn')?.addEventListener('click', () => this.initiateCall('voice'));
    }

    loadTheme() {
        const theme = localStorage.getItem(CONFIG.STORAGE_KEYS.THEME) || 'light';
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            const toggle = document.getElementById('theme-toggle');
            if (toggle) toggle.checked = true;
        }
    }

    async loadConversations() {
        try {
            this.conversations = await apiClient.getConversations();
            this.renderConversations();
        } catch (error) {
            console.error('Failed to load conversations:', error);
        }
    }

    renderConversations() {
        const container = document.getElementById('conversations-container');
        container.innerHTML = '';

        if (this.conversations.length === 0) {
            container.innerHTML = '<p class="text-muted text-center" style="padding: 1rem;">No conversations yet</p>';
            return;
        }

        this.conversations.forEach(conv => {
            const convElement = document.createElement('div');
            convElement.className = `conversation-item ${this.currentConversation?.id === conv.id ? 'active' : ''}`;
            
            const lastMessage = conv.last_message;
            const preview = lastMessage ? lastMessage.content || '[Media]' : 'No messages';
            const avatar = this.getConversationAvatar(conv);

            convElement.innerHTML = `
                <img src="${avatar}" alt="Avatar" class="avatar-sm">
                <div class="conversation-info">
                    <div class="conversation-name">${Utils.escapeHtml(conv.title || 'Conversation')}</div>
                    <div class="conversation-preview">${Utils.escapeHtml(preview.substring(0, 40))}</div>
                </div>
                <div class="conversation-time">${lastMessage ? Utils.formatTime(lastMessage.created_at) : ''}</div>
            `;

            convElement.addEventListener('click', () => this.selectConversation(conv));
            container.appendChild(convElement);
        });
    }

    getConversationAvatar(conv) {
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.title || 'Chat')}&background=5B6FFF&color=fff`;
    }

    async selectConversation(conversation) {
        this.currentConversation = conversation;
        await this.loadMessages();
        this.renderConversations();
        
        document.getElementById('chat-area').classList.remove('hidden');
        document.getElementById('empty-state').classList.add('hidden');
        
        document.getElementById('chat-title').textContent = conversation.title || 'Conversation';
        document.getElementById('chat-subtitle').textContent = `${conversation.members?.length || 2} members`;
    }

    async loadMessages() {
        if (!this.currentConversation) return;

        try {
            this.messages = await apiClient.getMessages(this.currentConversation.id);
            this.renderMessages();
        } catch (error) {
            console.error('Failed to load messages:', error);
        }
    }

    renderMessages() {
        const container = document.getElementById('messages-container');
        container.innerHTML = '';

        this.messages.forEach((message, index) => {
            const messageElement = this.createMessageElement(message);
            container.appendChild(messageElement);
        });

        // Scroll to bottom
        Utils.scrollToElement(container.lastElementChild);
    }

    createMessageElement(message) {
        const div = document.createElement('div');
        const isOwn = message.sender_id === authManager.currentUser.id;
        
        div.className = `message ${isOwn ? 'own' : ''}`;

        let content = '';
        if (message.message_type === 'text') {
            content = `<div class="message-bubble">${Utils.escapeHtml(message.content)}</div>`;
        } else if (message.message_type === 'image') {
            content = `<img src="${message.media_url}" alt="Image" class="message-media image">`;
        } else if (message.message_type === 'video') {
            content = `<video src="${message.media_url}" class="message-media video" controls></video>`;
        } else if (message.message_type === 'voice') {
            content = `<audio src="${message.media_url}" controls></audio>`;
        } else if (message.message_type === 'document') {
            content = `<div class="media-info ${isOwn ? 'own' : ''}">
                <i class="fas ${Utils.getFileTypeIcon(message.media_name)}"></i>
                <div>
                    <div>${Utils.escapeHtml(message.media_name)}</div>
                    <small>${Utils.formatFileSize(message.media_size)}</small>
                </div>
            </div>`;
        } else if (message.message_type === 'location') {
            content = `<div class="message-bubble">
                <i class="fas fa-map-marker-alt"></i> ${Utils.escapeHtml(message.location_address)}
            </div>`;
        }

        div.innerHTML = `
            <div class="message-content">
                ${content}
                <div class="message-time">${Utils.formatMessageTime(message.created_at)}</div>
            </div>
        `;

        return div;
    }

    async sendMessage() {
        const input = document.getElementById('message-input');
        const content = input.value.trim();

        if (!content || !this.currentConversation) return;

        input.value = '';
        input.focus();

        try {
            const message = await apiClient.sendMessage(this.currentConversation.id, content, 'text');
            this.messages.push(message);
            this.renderMessages();
        } catch (error) {
            authManager.showError('Failed to send message');
            console.error('Send message error:', error);
        }
    }

    async handleFileUpload(e) {
        const files = Array.from(e.target.files);
        if (!files.length || !this.currentConversation) return;

        for (const file of files) {
            if (file.size > CONFIG.MAX_FILE_SIZE) {
                authManager.showError(`File ${file.name} is too large`);
                continue;
            }

            try {
                const isImage = Utils.isImage(file.name);
                const isVideo = Utils.isVideo(file.name);
                const isAudio = Utils.isAudio(file.name);

                let messageType = 'document';
                if (isImage) messageType = 'image';
                else if (isVideo) messageType = 'video';
                else if (isAudio) messageType = 'voice';

                const media = await apiClient.uploadMedia(file, this.currentConversation.id);
                
                const message = await apiClient.sendMessage(
                    this.currentConversation.id,
                    file.name,
                    messageType,
                    {
                        media_url: media.file_url,
                        media_name: file.name,
                        media_size: file.size
                    }
                );

                this.messages.push(message);
                this.renderMessages();
            } catch (error) {
                authManager.showError(`Failed to upload ${file.name}`);
                console.error('Upload error:', error);
            }
        }

        e.target.value = '';
    }

    async shareLocation() {
        try {
            const location = await Utils.getLocation();
            
            const message = await apiClient.sendMessage(
                this.currentConversation.id,
                location.address || 'Location',
                'location',
                {
                    location_latitude: location.latitude,
                    location_longitude: location.longitude,
                    location_address: location.address || `${location.latitude}, ${location.longitude}`
                }
            );

            this.messages.push(message);
            this.renderMessages();
            authManager.showSuccess('Location shared');
        } catch (error) {
            authManager.showError('Failed to share location');
        }
    }

    openNewConvModal() {
        document.getElementById('new-conv-modal').classList.remove('hidden');
    }

    searchConversations(query) {
        if (!query) {
            this.renderConversations();
            return;
        }

        const filtered = this.conversations.filter(conv =>
            conv.title.toLowerCase().includes(query.toLowerCase())
        );

        const container = document.getElementById('conversations-container');
        container.innerHTML = '';

        filtered.forEach(conv => {
            const convElement = document.createElement('div');
            convElement.className = `conversation-item ${this.currentConversation?.id === conv.id ? 'active' : ''}`;
            
            const lastMessage = conv.last_message;
            const preview = lastMessage ? lastMessage.content : 'No messages';

            convElement.innerHTML = `
                <img src="${this.getConversationAvatar(conv)}" alt="Avatar" class="avatar-sm">
                <div class="conversation-info">
                    <div class="conversation-name">${Utils.escapeHtml(conv.title)}</div>
                    <div class="conversation-preview">${Utils.escapeHtml(preview.substring(0, 40))}</div>
                </div>
            `;

            convElement.addEventListener('click', () => this.selectConversation(conv));
            container.appendChild(convElement);
        });
    }

    switchTab(tab) {
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tab}"]`)?.classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
        document.getElementById(`${tab}-tab`)?.classList.remove('hidden');
    }

    async openSettings() {
        document.getElementById('settings-modal').classList.remove('hidden');
        
        if (authManager.currentUser) {
            document.getElementById('profile-name').value = authManager.currentUser.full_name || '';
            document.getElementById('profile-bio').value = authManager.currentUser.bio || '';
        }
    }

    async saveProfile() {
        const name = document.getElementById('profile-name').value.trim();
        const bio = document.getElementById('profile-bio').value.trim();

        if (!name) {
            authManager.showError('Name cannot be empty');
            return;
        }

        try {
            await apiClient.updateUser(authManager.currentUser.id, {
                full_name: name,
                bio: bio
            });
            
            authManager.currentUser.full_name = name;
            authManager.currentUser.bio = bio;
            authManager.updateUserUI();
            
            authManager.showSuccess('Profile updated');
            document.getElementById('settings-modal').classList.add('hidden');
        } catch (error) {
            authManager.showError('Failed to update profile');
        }
    }

    async initiateCall(type) {
        if (!this.currentConversation) return;

        try {
            const call = await apiClient.initiateCall(this.currentConversation.id, type);
            callManager.openCallWindow(call, type);
        } catch (error) {
            authManager.showError('Failed to initiate call');
        }
    }
}

// Modal close handlers
function closeNewConvModal() {
    document.getElementById('new-conv-modal').classList.add('hidden');
}

function closeSettingsModal() {
    document.getElementById('settings-modal').classList.add('hidden');
}

// Initialize chat manager
const chatManager = new ChatManager();
