class ImageEnhancer {
    constructor() {
        this.originalImage = null;
        this.editedImage = null;
        this.currentImageData = null;
        this.backendUrl = 'http://localhost:5000';
        this.initializeEventListeners();
        this.testBackendConnection();
    }

    async testBackendConnection() {
        try {
            const response = await fetch(`${this.backendUrl}/health`);
            if (response.ok) {
                const data = await response.json();
                console.log('✅ Backend connection successful:', data.message);
                this.showMessage('Backend connected successfully!', 'success');
            } else {
                console.warn('⚠️ Backend connection failed');
                this.showMessage('Backend connection failed', 'warning');
            }
        } catch (error) {
            console.error('❌ Cannot connect to backend:', error);
            this.showMessage('Backend server is not running. Please make sure the Python backend is started.', 'error');
        }
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.status-message');
        existingMessages.forEach(msg => msg.remove());

        const messageDiv = document.createElement('div');
        messageDiv.className = `status-message ${type}`;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 10000;
            max-width: 400px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            color: white;
            font-weight: 500;
            animation: slideIn 0.3s ease-out;
        `;

        if (type === 'success') {
            messageDiv.style.background = '#28a745';
        } else if (type === 'error') {
            messageDiv.style.background = '#dc3545';
        } else if (type === 'warning') {
            messageDiv.style.background = '#ffc107';
            messageDiv.style.color = '#000';
        } else {
            messageDiv.style.background = '#17a2b8';
        }

        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => messageDiv.remove(), 300);
            }
        }, 5000);
    }

    initializeEventListeners() {
        // File upload
        document.getElementById('image-upload').addEventListener('change', (e) => this.handleImageUpload(e));
        document.getElementById('use-sample').addEventListener('change', (e) => this.handleSampleImage(e));

        // Enhancement controls
        this.setupSlider('brightness', 'brightness-value');
        this.setupSlider('contrast', 'contrast-value');
        this.setupSlider('sharpness', 'sharpness-value');
        this.setupSlider('blur', 'blur-value');
        this.setupSlider('border-size', 'border-size-value');
        this.setupSlider('font-size', 'font-size-value');
        this.setupSlider('max-width', 'max-width-value');

        // Border controls
        document.getElementById('add-border').addEventListener('change', this.toggleBorderControls.bind(this));
        document.getElementById('border-color').addEventListener('change', this.previewChanges.bind(this));

       
        // Quote controls
        document.getElementById('quote-select').addEventListener('change', this.handleQuoteChange.bind(this));
        document.getElementById('custom-quote').addEventListener('input', this.previewChanges.bind(this));

        // Text controls
        document.getElementById('text-position').addEventListener('change', this.previewChanges.bind(this));
        document.getElementById('text-outline').addEventListener('change', this.previewChanges.bind(this));
        document.getElementById('text-color').addEventListener('change', this.previewChanges.bind(this));
        document.getElementById('outline-color').addEventListener('change', this.previewChanges.bind(this));

        // Buttons
        document.getElementById('apply-btn').addEventListener('click', () => this.processImage());
        document.getElementById('download-btn').addEventListener('click', () => this.downloadImage());

        // Initialize controls
        this.toggleBorderControls();
        this.toggleSplitControls();
        this.handleQuoteChange();
    }

    setupSlider(sliderId, valueId) {
        const slider = document.getElementById(sliderId);
        const value = document.getElementById(valueId);
        
        slider.addEventListener('input', (e) => {
            value.textContent = e.target.value;
            this.previewChanges();
        });
    }

    toggleBorderControls() {
        const borderEnabled = document.getElementById('add-border').checked;
        const borderControls = document.querySelectorAll('.border-control');
        borderControls.forEach(control => {
            control.style.opacity = borderEnabled ? '1' : '0.5';
            control.querySelector('input').disabled = !borderEnabled;
        });
        this.previewChanges();
    }

   
    handleQuoteChange() {
        const quoteSelect = document.getElementById('quote-select');
        const customQuote = document.getElementById('custom-quote');
        
        if (quoteSelect.value === 'custom') {
            customQuote.style.display = 'block';
            customQuote.disabled = false;
        } else {
            customQuote.style.display = 'none';
            customQuote.disabled = true;
            this.previewChanges();
        }
    }

    async handleImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                this.showMessage('Image size too large. Please choose an image under 10MB.', 'error');
                return;
            }
            await this.loadImage(file);
            this.showMessage('Image uploaded successfully!', 'success');
        }
    }

    async handleSampleImage(event) {
        if (event.target.checked) {
            try {
                this.showLoading(true);
                const response = await fetch(`${this.backendUrl}/sample`);
                if (response.ok) {
                    const blob = await response.blob();
                    const url = URL.createObjectURL(blob);
                    this.displayOriginalImage(url);
                    this.showMessage('Sample image loaded!', 'success');
                } else {
                    this.showMessage('Failed to load sample image', 'error');
                }
            } catch (error) {
                console.error('Error loading sample image:', error);
                this.showMessage('Failed to load sample image. Make sure backend is running.', 'error');
            } finally {
                this.showLoading(false);
            }
        } else {
            this.clearImage();
        }
    }

    async loadImage(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.displayOriginalImage(e.target.result);
                resolve();
            };
            reader.onerror = () => {
                this.showMessage('Error reading image file', 'error');
            };
            reader.readAsDataURL(file);
        });
    }

    displayOriginalImage(dataUrl) {
        const img = document.getElementById('original-image');
        const placeholder = document.querySelector('#original-container .placeholder');
        
        img.onload = () => {
            img.style.display = 'block';
            placeholder.style.display = 'none';
            this.originalImage = dataUrl;
            this.previewChanges();
        };
        img.src = dataUrl;
    }

    clearImage() {
        const img = document.getElementById('original-image');
        const placeholder = document.querySelector('#original-container .placeholder');
        
        img.style.display = 'none';
        placeholder.style.display = 'block';
        this.originalImage = null;
        this.clearEditedImage();
    }

    clearEditedImage() {
        const img = document.getElementById('edited-image');
        const placeholder = document.querySelector('#edited-container .placeholder');
        
        img.style.display = 'none';
        placeholder.style.display = 'block';
        document.getElementById('download-btn').disabled = true;
    }

    getSettings() {
        return {
            brightness: parseFloat(document.getElementById('brightness').value),
            contrast: parseFloat(document.getElementById('contrast').value),
            sharpness: parseFloat(document.getElementById('sharpness').value),
            blur: parseFloat(document.getElementById('blur').value),
            add_border: document.getElementById('add-border').checked,
            border_size: parseInt(document.getElementById('border-size').value),
            border_color: document.getElementById('border-color').value,
            quote: this.getQuoteText(),
            font_size: parseInt(document.getElementById('font-size').value),
            max_width: parseInt(document.getElementById('max-width').value),
            position: document.getElementById('text-position').value,
            text_outline: document.getElementById('text-outline').checked,
            text_color: document.getElementById('text-color').value,
            outline_color: document.getElementById('outline-color').value
        };
    }

    getQuoteText() {
        const quoteSelect = document.getElementById('quote-select');
        if (quoteSelect.value === 'custom') {
            return document.getElementById('custom-quote').value;
        }
        return quoteSelect.value;
    }

    async previewChanges() {
        if (!this.originalImage) return;

        const settings = this.getSettings();
        
        this.showLoading(true);

        try {
            const formData = new FormData();
            
            // Convert data URL to blob for upload
            const blob = await this.dataURLtoBlob(this.originalImage);
            formData.append('image', blob, 'image.png');
            formData.append('settings', JSON.stringify(settings));

            const response = await fetch(`${this.backendUrl}/process`, {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                this.displayEditedImage(url);
            } else {
                const error = await response.json();
                this.showMessage(`Processing failed: ${error.error}`, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            this.showMessage('Failed to process image. Make sure backend is running.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async processImage() {
        if (!this.originalImage) {
            this.showMessage('Please upload an image first!', 'warning');
            return;
        }

        const settings = this.getSettings();
        
        this.showLoading(true);

        try {
            const formData = new FormData();
            const blob = await this.dataURLtoBlob(this.originalImage);
            formData.append('image', blob, 'image.png');
            formData.append('settings', JSON.stringify(settings));

            const response = await fetch(`${this.backendUrl}/process`, {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                this.displayEditedImage(url);
                this.currentImageData = url;
                document.getElementById('download-btn').disabled = false;
                this.showMessage('Image processed successfully! Ready for download.', 'success');
            } else {
                const error = await response.json();
                this.showMessage(`Processing failed: ${error.error}`, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            this.showMessage('Failed to process image. Make sure backend is running.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    displayEditedImage(url) {
        const img = document.getElementById('edited-image');
        const placeholder = document.querySelector('#edited-container .placeholder');
        
        img.onload = () => {
            img.style.display = 'block';
            placeholder.style.display = 'none';
        };
        img.src = url;
    }

    downloadImage() {
        if (this.currentImageData) {
            const link = document.createElement('a');
            link.href = this.currentImageData;
            link.download = 'inspiration_nature.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            this.showMessage('Image download started!', 'success');
        } else {
            this.showMessage('No processed image available for download', 'warning');
        }
    }

    showLoading(show) {
        const overlay = document.getElementById('loading-overlay');
        overlay.style.display = show ? 'flex' : 'none';
    }

    async dataURLtoBlob(dataUrl) {
        const response = await fetch(dataUrl);
        return await response.blob();
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ImageEnhancer();
    console.log('🌿 Inspiration Quotes - Nature Image Enhancer Frontend Loaded');
});