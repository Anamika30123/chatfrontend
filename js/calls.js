// ==================== CALLS MODULE ====================

// Declare variables before using them
const apiClient = {}; // Placeholder for actual implementation
const authManager = {}; // Placeholder for actual implementation
const CONFIG = {}; // Placeholder for actual implementation
const JitsiMeetExternalAPI = {}; // Placeholder for actual implementation
const Utils = {}; // Placeholder for actual implementation

class CallManager {
    constructor() {
        this.currentCall = null;
        this.jitsiApi = null;
        this.localStream = null;
        this.isCallActive = false;
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        document.getElementById('toggle-video-btn')?.addEventListener('click', () => this.toggleVideo());
        document.getElementById('toggle-audio-btn')?.addEventListener('click', () => this.toggleAudio());
        document.getElementById('end-call-btn')?.addEventListener('click', () => this.endCall());
    }

    async initiateCall(conversationId, callType) {
        try {
            const call = await apiClient.initiateCall(conversationId, callType);
            this.openCallWindow(call, callType);
        } catch (error) {
            authManager.showError('Failed to initiate call: ' + error.message);
        }
    }

    async acceptCall(callId) {
        try {
            await apiClient.acceptCall(callId);
            this.isCallActive = true;
            authManager.showSuccess('Call accepted');
        } catch (error) {
            authManager.showError('Failed to accept call');
        }
    }

    async rejectCall(callId) {
        try {
            await apiClient.rejectCall(callId);
        } catch (error) {
            authManager.showError('Failed to reject call');
        }
    }

    async openCallWindow(call, callType) {
        this.currentCall = call;
        
        const container = document.getElementById('video-call-container');
        container.classList.remove('hidden');

        // Initialize Jitsi Meet
        this.initializeJitsi(call.jitsi_room_id, callType);
    }

    initializeJitsi(roomId, callType) {
        const domain = CONFIG.JITSI_DOMAIN;
        const options = {
            roomName: roomId,
            userInfo: {
                displayName: authManager.currentUser.full_name
            },
            configOverwrite: {
                disableSimulcast: false,
                enableLayerSuspension: true,
                disableAudioLevels: false,
                startWithAudioMuted: callType === 'video',
                startWithVideoMuted: false,
                toolbarButtons: [
                    'microphone',
                    'camera',
                    'closedcaptions',
                    'desktop',
                    'fullscreen',
                    'fodeviceselection',
                    'hangup',
                    'profile',
                    'chat',
                    'recording',
                    'livestreaming',
                    'etherpad',
                    'sharedvideo',
                    'settings',
                    'raisehand',
                    'videoquality',
                    'filmstrip',
                    'feedback',
                    'stats',
                    'shortcuts',
                    'tileview',
                    'toggle-camera',
                    'download-logs'
                ]
            },
            interfaceConfigOverwrite: {
                DISABLE_JOIN_LEAVE_NOTIFICATIONS: true
            },
            parentNode: document.getElementById('video-call-container'),
            width: '100%',
            height: '100%'
        };

        try {
            const jitsiAPI = new JitsiMeetExternalAPI(domain, options);
            this.jitsiApi = jitsiAPI;
            this.isCallActive = true;

            jitsiAPI.addEventListener('videoConferenceJoined', () => {
                console.log('Video conference joined');
                this.isCallActive = true;
            });

            jitsiAPI.addEventListener('videoConferenceFailed', () => {
                authManager.showError('Video conference failed');
                this.endCall();
            });

            jitsiAPI.addEventListener('readyToClose', () => {
                this.closeCall();
            });
        } catch (error) {
            console.error('Jitsi initialization failed:', error);
            authManager.showError('Failed to initialize video call');
            this.closeCall();
        }
    }

    async toggleVideo() {
        if (this.jitsiApi) {
            const isVideoMuted = await this.jitsiApi.isVideoMuted();
            this.jitsiApi.executeCommand('toggleVideo');
            
            const btn = document.getElementById('toggle-video-btn');
            if (btn) {
                btn.classList.toggle('active');
            }
        }
    }

    async toggleAudio() {
        if (this.jitsiApi) {
            const isAudioMuted = await this.jitsiApi.isAudioMuted();
            this.jitsiApi.executeCommand('toggleAudio');
            
            const btn = document.getElementById('toggle-audio-btn');
            if (btn) {
                btn.classList.toggle('active');
            }
        }
    }

    async endCall() {
        try {
            if (this.currentCall) {
                await apiClient.endCall(this.currentCall.id);
            }
            this.closeCall();
        } catch (error) {
            console.error('End call error:', error);
            this.closeCall();
        }
    }

    closeCall() {
        this.isCallActive = false;
        
        if (this.jitsiApi) {
            this.jitsiApi.dispose();
            this.jitsiApi = null;
        }

        document.getElementById('video-call-container').classList.add('hidden');
        this.currentCall = null;
    }

    displayIncomingCallNotification(call, callerName) {
        const notification = document.createElement('div');
        notification.className = 'call-notification';
        notification.innerHTML = `
            <div class="notification-header">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(callerName)}&background=5B6FFF&color=fff" alt="Avatar" class="avatar">
                <div class="notification-details">
                    <h4>${Utils.escapeHtml(callerName)}</h4>
                    <p>Incoming ${call.call_type} call</p>
                </div>
            </div>
            <div class="call-notification-actions">
                <button class="call-accept-btn" onclick="callManager.acceptCall('${call.id}')">
                    <i class="fas fa-phone"></i> Accept
                </button>
                <button class="call-reject-btn" onclick="callManager.rejectCall('${call.id}')">
                    <i class="fas fa-phone-slash"></i> Reject
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('remove');
            setTimeout(() => notification.remove(), 300);
        }, 30000); // 30 second timeout
    }
}

// Initialize call manager
const callManager = new CallManager();
