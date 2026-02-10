// ==================== MEDIA MODULE ====================

// Declare necessary variables
const authManager = {}; // Placeholder for authManager
const chatManager = {}; // Placeholder for chatManager
const apiClient = {}; // Placeholder for apiClient
const CONFIG = {}; // Placeholder for CONFIG
const Utils = {}; // Placeholder for Utils

class MediaManager {
    constructor() {
        this.mediaRecorder = null;
        this.recordedChunks = [];
        this.isRecording = false;
    }

    // Request microphone permission
    async requestMicrophonePermission() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            return stream;
        } catch (error) {
            console.error('Microphone permission denied:', error);
            authManager.showError('Microphone permission denied');
            return null;
        }
    }

    // Request camera permission
    async requestCameraPermission() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720 },
                audio: true
            });
            return stream;
        } catch (error) {
            console.error('Camera permission denied:', error);
            authManager.showError('Camera permission denied');
            return null;
        }
    }

    // Start recording audio
    async startAudioRecording() {
        try {
            const stream = await this.requestMicrophonePermission();
            if (!stream) return null;

            this.recordedChunks = [];
            this.mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm;codecs=opus',
                audioBitsPerSecond: 128000
            });

            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.recordedChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = () => {
                const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
                this.handleRecordedAudio(blob);
            };

            this.mediaRecorder.start();
            this.isRecording = true;
            authManager.showSuccess('Recording started');

            return this.mediaRecorder;
        } catch (error) {
            console.error('Audio recording error:', error);
            authManager.showError('Failed to start recording');
            return null;
        }
    }

    // Stop recording audio
    async stopAudioRecording() {
        if (!this.mediaRecorder) return;

        this.mediaRecorder.stop();
        
        // Stop all tracks
        this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
        
        this.isRecording = false;
        authManager.showSuccess('Recording stopped');
    }

    // Handle recorded audio
    async handleRecordedAudio(blob) {
        if (!chatManager.currentConversation) {
            authManager.showError('No conversation selected');
            return;
        }

        try {
            const filename = `audio_${Date.now()}.webm`;
            const file = new File([blob], filename, { type: 'audio/webm' });

            const media = await apiClient.uploadMedia(file, chatManager.currentConversation.id);
            
            const message = await apiClient.sendMessage(
                chatManager.currentConversation.id,
                filename,
                'voice',
                {
                    media_url: media.file_url,
                    media_name: filename,
                    media_size: blob.size
                }
            );

            chatManager.messages.push(message);
            chatManager.renderMessages();
            authManager.showSuccess('Voice message sent');
        } catch (error) {
            authManager.showError('Failed to send voice message');
            console.error('Voice message error:', error);
        }
    }

    // Validate file before upload
    validateFile(file) {
        // Check file size
        if (file.size > CONFIG.MAX_FILE_SIZE) {
            authManager.showError(`File size exceeds ${Utils.formatFileSize(CONFIG.MAX_FILE_SIZE)} limit`);
            return false;
        }

        // Check file type
        if (!CONFIG.ALLOWED_FILE_TYPES.includes(file.type)) {
            authManager.showError('File type not allowed');
            return false;
        }

        return true;
    }

    // Get file preview
    getFilePreview(file) {
        if (Utils.isImage(file.name)) {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.readAsDataURL(file);
            });
        } else if (Utils.isVideo(file.name)) {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.readAsDataURL(file);
            });
        }

        return null;
    }

    // Process image before upload
    async processImage(file, maxWidth = 800, maxHeight = 800) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    let width = img.width;
                    let height = img.height;

                    if (width > maxWidth || height > maxHeight) {
                        const scale = Math.min(maxWidth / width, maxHeight / height);
                        width *= scale;
                        height *= scale;
                    }

                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    canvas.toBlob((blob) => {
                        resolve(blob);
                    }, 'image/jpeg', 0.8);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // Generate thumbnail for video
    async generateVideoThumbnail(file) {
        return new Promise((resolve) => {
            const video = document.createElement('video');
            video.src = URL.createObjectURL(file);
            video.onloadedmetadata = () => {
                video.currentTime = 0;
            };
            video.onseeked = () => {
                const canvas = document.createElement('canvas');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(video, 0, 0);

                canvas.toBlob((blob) => {
                    URL.revokeObjectURL(video.src);
                    resolve(blob);
                }, 'image/jpeg', 0.7);
            };
        });
    }
}

// Initialize media manager
const mediaManager = new MediaManager();
