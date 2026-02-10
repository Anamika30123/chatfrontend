// ==================== NOTIFICATIONS MODULE ====================

class NotificationManager {
    constructor(apiClient, Utils, authManager, CONFIG) {
        this.apiClient = apiClient;
        this.Utils = Utils;
        this.authManager = authManager;
        this.CONFIG = CONFIG;
        this.notifications = [];
        this.unreadCount = 0;
        this.notificationCheckInterval = null;
        
        this.initializeEventListeners();
        this.startNotificationPolling();
    }

    initializeEventListeners() {
        document.getElementById('clear-notifications-btn')?.addEventListener('click', () => this.clearAllNotifications());
    }

    startNotificationPolling() {
        // Poll for notifications every 5 seconds
        this.notificationCheckInterval = setInterval(() => {
            this.loadNotifications();
        }, 5000);

        // Load immediately
        this.loadNotifications();
    }

    async loadNotifications() {
        try {
            const response = await this.apiClient.getNotifications(50, false);
            this.notifications = response || [];
            this.updateUnreadCount();
            this.renderNotifications();
        } catch (error) {
            console.error('Failed to load notifications:', error);
        }
    }

    updateUnreadCount() {
        this.unreadCount = this.notifications.filter(n => !n.is_read).length;
        
        const badge = document.getElementById('notification-badge');
        if (badge) {
            if (this.unreadCount > 0) {
                badge.textContent = this.unreadCount;
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        }
    }

    renderNotifications() {
        const container = document.getElementById('notifications-list');
        if (!container) return;

        container.innerHTML = '';

        if (this.notifications.length === 0) {
            container.innerHTML = `
                <div class="empty-notifications">
                    <i class="fas fa-bell"></i>
                    <p>No notifications yet</p>
                </div>
            `;
            return;
        }

        this.notifications.forEach(notification => {
            const element = this.createNotificationElement(notification);
            container.appendChild(element);
        });
    }

    createNotificationElement(notification) {
        const div = document.createElement('div');
        div.className = `notification-item ${notification.is_read ? '' : 'unread'}`;
        
        const typeIcon = this.getNotificationIcon(notification.type);
        const typeClass = notification.type.replace('_', '-');
        
        let actionButtons = '';
        if (notification.type === 'friend_request') {
            actionButtons = `
                <div class="notification-actions">
                    <button class="notification-action-btn primary" onclick="notificationManager.acceptFriendRequest('${notification.id}')">Accept</button>
                    <button class="notification-action-btn secondary" onclick="notificationManager.rejectFriendRequest('${notification.id}')">Reject</button>
                </div>
            `;
        } else if (notification.type === 'call') {
            actionButtons = `
                <div class="notification-actions">
                    <button class="notification-action-btn primary" onclick="callManager.acceptCall('${notification.call_id}')">Join</button>
                </div>
            `;
        }

        div.innerHTML = `
            <img src="https://ui-avatars.com/api/?name=N&background=5B6FFF&color=fff" alt="Avatar" class="avatar">
            <div class="notification-info">
                <span class="notification-type-badge ${typeClass}"><i class="fas ${typeIcon}"></i> ${notification.type.replace('_', ' ')}</span>
                <h4 class="notification-title">${this.Utils.escapeHtml(notification.title)}</h4>
                <p class="notification-body">${this.Utils.escapeHtml(notification.body)}</p>
                <p class="notification-time">${this.Utils.formatTime(notification.created_at)}</p>
            </div>
            ${actionButtons}
        `;

        if (!notification.is_read) {
            div.addEventListener('click', () => this.markAsRead(notification.id));
        }

        return div;
    }

    getNotificationIcon(type) {
        const icons = {
            'message': 'fa-envelope',
            'call': 'fa-phone',
            'friend_request': 'fa-user-plus',
            'friend_accepted': 'fa-user-check',
            'system': 'fa-info-circle'
        };
        return icons[type] || 'fa-bell';
    }

    async markAsRead(notificationId) {
        try {
            await this.apiClient.markNotificationRead(notificationId);
            const notification = this.notifications.find(n => n.id === notificationId);
            if (notification) {
                notification.is_read = true;
                notification.read_at = new Date().toISOString();
            }
            this.updateUnreadCount();
            this.renderNotifications();
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    }

    async clearAllNotifications() {
        if (confirm('Clear all notifications?')) {
            // Mark all as read
            for (const notification of this.notifications) {
                if (!notification.is_read) {
                    try {
                        await this.apiClient.markNotificationRead(notification.id);
                    } catch (error) {
                        console.error('Failed to clear notification:', error);
                    }
                }
            }
            
            this.loadNotifications();
            this.authManager.showSuccess('Notifications cleared');
        }
    }

    async acceptFriendRequest(notificationId) {
        // Implementation for accepting friend request
        this.authManager.showSuccess('Friend request accepted');
        this.loadNotifications();
    }

    async rejectFriendRequest(notificationId) {
        // Implementation for rejecting friend request
        this.authManager.showSuccess('Friend request rejected');
        this.loadNotifications();
    }

    showToastNotification(title, body, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `notification-toast ${type}`;
        
        const icons = {
            'info': 'fa-info-circle',
            'success': 'fa-check-circle',
            'warning': 'fa-exclamation-triangle',
            'error': 'fa-exclamation-circle'
        };

        toast.innerHTML = `
            <div class="toast-header">
                <div class="toast-icon ${type}">
                    <i class="fas ${icons[type]}"></i>
                </div>
                <div class="toast-content">
                    <p class="toast-title">${this.Utils.escapeHtml(title)}</p>
                    <p class="toast-message">${this.Utils.escapeHtml(body)}</p>
                </div>
                <button class="toast-close">&times;</button>
            </div>
            <div class="toast-progress"></div>
        `;

        document.body.appendChild(toast);

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            toast.classList.add('remove');
            setTimeout(() => toast.remove(), 300);
        });

        setTimeout(() => {
            toast.classList.add('remove');
            setTimeout(() => toast.remove(), 300);
        }, this.CONFIG.NOTIFICATION_DURATION);
    }

    destroy() {
        if (this.notificationCheckInterval) {
            clearInterval(this.notificationCheckInterval);
        }
    }
}

// Initialize notification manager
// const notificationManager = new NotificationManager();
