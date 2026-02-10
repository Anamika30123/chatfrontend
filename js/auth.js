// ==================== AUTHENTICATION MODULE ====================

const apiClient = {}; // Declare apiClient variable
const Utils = {}; // Declare Utils variable
const CONFIG = {}; // Declare CONFIG variable

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.initializeEventListeners();
        this.checkAuthStatus();
    }

    initializeEventListeners() {
        // Login Form
        document.getElementById('login-form')?.addEventListener('submit', (e) => this.handleLogin(e));

        // Signup Form
        document.getElementById('signup-form')?.addEventListener('submit', (e) => this.handleSignup(e));

        // Forgot Password Form
        document.getElementById('forgot-password-form')?.addEventListener('submit', (e) => this.handleForgotPassword(e));

        // Logout Button
        document.getElementById('logout-btn')?.addEventListener('click', () => this.handleLogout());

        // Theme Toggle
        document.getElementById('theme-toggle')?.addEventListener('change', (e) => this.toggleTheme(e.target.checked));

        // Verify email on page load if token exists
        const urlParams = new URLSearchParams(window.location.search);
        const verificationToken = urlParams.get('token');
        if (verificationToken) {
            this.verifyEmailToken(verificationToken);
        }
    }

    async checkAuthStatus() {
        const token = apiClient.getToken();
        if (token) {
            try {
                this.currentUser = await apiClient.getCurrentUser();
                this.isAuthenticated = true;
                this.showChatApp();
                this.updateUserUI();
            } catch (error) {
                console.error('Auth check failed:', error);
                this.showAuthApp();
            }
        } else {
            this.showAuthApp();
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        if (!Utils.validateEmail(email)) {
            this.showError('Invalid email address');
            return;
        }

        try {
            this.showLoading(true);
            const response = await apiClient.login(email, password);
            
            this.currentUser = response;
            this.isAuthenticated = true;
            
            if (!response.email_verified) {
                this.showAuthPage('verify-email');
                this.showSuccess('Please check your email to verify your account');
            } else {
                this.showChatApp();
                this.updateUserUI();
                this.showSuccess('Login successful!');
            }
        } catch (error) {
            this.showError(error.message || 'Login failed');
        } finally {
            this.showLoading(false);
        }
    }

    async handleSignup(e) {
        e.preventDefault();

        const fullName = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('signup-confirm').value;
        const termsCheckbox = document.getElementById('terms-checkbox').checked;

        if (!fullName || !email || !password || !confirmPassword) {
            this.showError('Please fill in all fields');
            return;
        }

        if (!Utils.validateEmail(email)) {
            this.showError('Invalid email address');
            return;
        }

        if (!Utils.validatePassword(password)) {
            this.showError('Password must be at least 8 characters with uppercase, lowercase, and numbers');
            return;
        }

        if (password !== confirmPassword) {
            this.showError('Passwords do not match');
            return;
        }

        if (!termsCheckbox) {
            this.showError('Please accept the terms and conditions');
            return;
        }

        try {
            this.showLoading(true);
            const response = await apiClient.register(email, password, fullName);
            
            this.currentUser = response;
            this.isAuthenticated = true;
            
            // Accept terms
            await apiClient.acceptTerms();
            
            // Show verification page
            this.showAuthPage('verify-email');
            this.showSuccess('Account created! Check your email to verify');
        } catch (error) {
            this.showError(error.message || 'Registration failed');
        } finally {
            this.showLoading(false);
        }
    }

    async handleForgotPassword(e) {
        e.preventDefault();

        const email = document.getElementById('reset-email').value.trim();

        if (!email || !Utils.validateEmail(email)) {
            this.showError('Please enter a valid email address');
            return;
        }

        try {
            this.showLoading(true);
            await apiClient.forgotPassword(email);
            this.showSuccess('Reset link sent to your email');
            this.showAuthPage('login');
        } catch (error) {
            this.showError(error.message || 'Failed to process request');
        } finally {
            this.showLoading(false);
        }
    }

    async verifyEmailToken(token) {
        try {
            this.showLoading(true);
            await apiClient.verifyEmail(token);
            this.showSuccess('Email verified successfully!');
            this.showAuthPage('login');
        } catch (error) {
            this.showError(error.message || 'Email verification failed');
        } finally {
            this.showLoading(false);
        }
    }

    async handleLogout() {
        try {
            this.showLoading(true);
            await apiClient.logout();
            this.currentUser = null;
            this.isAuthenticated = false;
            this.showAuthApp();
            this.showSuccess('Logged out successfully');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.showLoading(false);
        }
    }

    updateUserUI() {
        if (!this.currentUser) return;

        document.getElementById('user-name-sidebar').textContent = this.currentUser.full_name || 'User';
        document.getElementById('user-avatar-sidebar').src = this.currentUser.avatar_url || this.getDefaultAvatar();
        
        const statusEl = document.getElementById('user-status-sidebar');
        if (statusEl) {
            statusEl.textContent = this.currentUser.status === 'online' ? 'Online' : 'Away';
            statusEl.className = `user-status ${this.currentUser.status || 'offline'}`;
        }
    }

    getDefaultAvatar() {
        if (!this.currentUser) return '';
        const initials = Utils.getAvatarInitials(this.currentUser.full_name);
        const bgColor = Utils.getRandomColor();
        return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect fill='${bgColor}' width='48' height='48'/%3E%3Ctext x='50%' y='50%' text-anchor='middle' dy='.3em' fill='white' font-size='20' font-weight='bold'%3E${initials}%3C/text%3E%3C/svg%3E`;
    }

    toggleTheme(isDark) {
        if (isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem(CONFIG.STORAGE_KEYS.THEME, 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem(CONFIG.STORAGE_KEYS.THEME, 'light');
        }
    }

    loadTheme() {
        const theme = localStorage.getItem(CONFIG.STORAGE_KEYS.THEME) || 'light';
        const isDark = theme === 'dark';
        const toggle = document.getElementById('theme-toggle');
        
        if (isDark) {
            document.documentElement.classList.add('dark');
            if (toggle) toggle.checked = true;
        }
    }

    showAuthApp() {
        document.getElementById('auth-container').classList.remove('hidden');
        document.getElementById('chat-container').classList.add('hidden');
        this.showAuthPage('login');
    }

    showChatApp() {
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('chat-container').classList.remove('hidden');
    }

    showAuthPage(page) {
        document.querySelectorAll('.auth-page').forEach(el => el.classList.add('hidden'));
        const pageEl = document.getElementById(`${page}-page`);
        if (pageEl) pageEl.classList.remove('hidden');

        // Clear form
        if (page === 'login') {
            document.getElementById('login-form')?.reset();
        } else if (page === 'signup') {
            document.getElementById('signup-form')?.reset();
        } else if (page === 'forgot-password') {
            document.getElementById('forgot-password-form')?.reset();
        }
    }

    showLoading(show) {
        const spinner = document.getElementById('loading-spinner');
        if (show) {
            spinner.classList.remove('hidden');
        } else {
            spinner.classList.add('hidden');
        }
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `notification-toast ${type}`;
        toast.innerHTML = `
            <div class="toast-header">
                <div class="toast-icon ${type}">
                    <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                </div>
                <div class="toast-content">
                    <p class="toast-message">${Utils.escapeHtml(message)}</p>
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
        }, CONFIG.NOTIFICATION_DURATION);
    }
}

// Global functions for HTML onclick handlers
function switchAuthPage(page) {
    authManager.showAuthPage(page);
}

function showTerms() {
    const modal = document.getElementById('terms-modal');
    modal.classList.remove('hidden');
    
    const termsContent = document.getElementById('terms-content');
    termsContent.innerHTML = `
        <h2>Terms and Conditions</h2>
        <h3>1. Use License</h3>
        <p>Permission is granted to temporarily download one copy of the materials (information or software) on ChatApp for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:</p>
        <ul>
            <li>Modifying or copying the materials</li>
            <li>Using the materials for any commercial purpose or for any public display</li>
            <li>Attempting to decompile or reverse engineer any software contained on ChatApp</li>
            <li>Removing any copyright or other proprietary notations from the materials</li>
            <li>Transferring the materials to another person or "mirroring" the materials on any other server</li>
        </ul>
        
        <h3>2. Disclaimer</h3>
        <p>The materials on ChatApp are provided on an 'as is' basis. ChatApp makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.</p>
        
        <h3>3. Limitations</h3>
        <p>In no event shall ChatApp or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on ChatApp, even if ChatApp or an authorized representative has been notified orally or in writing of the possibility of such damage.</p>
        
        <h3>4. Accuracy of Materials</h3>
        <p>The materials appearing on ChatApp could include technical, typographical, or photographic errors. ChatApp does not warrant that any of the materials on ChatApp is accurate, complete, or current. ChatApp may make changes to the materials contained on ChatApp at any time without notice.</p>
        
        <h3>5. Links</h3>
        <p>ChatApp has not reviewed all of the sites linked to its website and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by ChatApp of the site. Use of any such linked website is at the user's own risk.</p>
        
        <h3>6. Modifications</h3>
        <p>ChatApp may revise these terms of service for its website at any time without notice. By using this website, you are agreeing to be bound by the then current version of these terms of service.</p>
        
        <h3>7. Governing Law</h3>
        <p>These terms and conditions are governed by and construed in accordance with the laws of your country, and you irrevocably submit to the exclusive jurisdiction of the courts located in that location.</p>
    `;
}

function closeTermsModal() {
    document.getElementById('terms-modal').classList.add('hidden');
}

// Initialize auth manager
const authManager = new AuthManager();
